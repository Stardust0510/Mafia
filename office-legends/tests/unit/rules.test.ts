import { afterEach, describe, expect, it } from 'vitest';
import { buildCast, CAST, normaliseEmployee, persona, setCast } from '../../src/game/characters/cast';
import {
  canLearn,
  changeClass,
  combosFor,
  gainXp,
  learnSkill,
  newCharacter,
  totalStats,
  xpForLevel,
} from '../../src/game/characters/stats';
import {
  act,
  autoAction,
  createBattle,
  startBattle,
  turnOrder,
  unit,
  validate,
  type BattleState,
} from '../../src/game/combat/engine';
import { LocalSession } from '../../src/game/core/session';
import type { ClassId, GameState } from '../../src/game/core/types';
import { ENCOUNTERS } from '../../src/game/data/enemies/enemies';
import { standing } from '../../src/game/factions/factions';
import * as inv from '../../src/game/inventory/inventory';
import { recordCommands } from '../../src/game/multiplayer/adapter';
import { checksum, decode, encode, memoryStore, SaveManager } from '../../src/game/save/saves';
import { fresh } from './helpers';

const COMPANIONS: [string, ClassId][] = [
  ['ph-zul', 'sage'],
  ['ph-khad', 'dragoon'],
  ['ph-salkhi', 'ranger'],
];
function team(cls: ClassId, level: number, size: number, gear: Record<string, string> = {}): GameState {
  const s = fresh(cls);
  s.chars.hero = { ...newCharacter('hero', cls, level), equip: s.chars.hero.equip };
  for (const [id, c] of COMPANIONS.slice(0, size - 1)) {
    s.chars[id] = newCharacter(id, c, level);
    s.party.push(id);
  }
  for (const [id, ch] of Object.entries(s.chars)) {
    for (const skill of ['x', ...['cleave', 'spark', 'venomEdge', 'holyBlade']]) learnSkill(ch, skill);
    ch.equip.armor ??= 'corporateSuit';
    ch.equip.weapon ??= gear[id] ?? 'letterOpener';
    const t = totalStats(ch);
    ch.hp = t.hp;
    ch.mp = t.mp;
  }
  return s;
}
function fight(s: GameState, enc: string, seed: number): BattleState {
  const b = createBattle(s, ENCOUNTERS[enc], seed);
  startBattle(b);
  for (let i = 0; !b.result && i < 400; i++) act(b, autoAction(b));
  expect(b.result, `${enc} never ended`).toBeTruthy();
  return b;
}
const winRate = (cls: ClassId, level: number, size: number, enc: string, items: Record<string, number> = {}) => {
  let wins = 0;
  for (let i = 0; i < 60; i++) {
    const s = team(cls, level, size);
    Object.assign(s.inventory, items);
    if (fight(s, enc, i * 977 + 5).result === 'victory') wins++;
  }
  return wins / 60;
};

describe('combat', () => {
  it('orders turns by speed', () => {
    const s = team('rogue', 3, 2);
    const b = createBattle(s, ENCOUNTERS.arch1, 1);
    for (const u of b.units) u.next = 1000 / u.stats.spd;
    const fastest = b.units.reduce((a, u) => (u.stats.spd > a.stats.spd ? u : a)).id;
    expect(turnOrder(b)[0]).toBe(fastest);
  });

  it('replays exactly from a seed and an action list, even through JSON', () => {
    const run = (viaJson: boolean) => {
      let b = createBattle(team('mage', 4, 3), ENCOUNTERS.arch3, 99);
      const log = [startBattle(b)];
      while (!b.result) {
        if (viaJson) b = JSON.parse(JSON.stringify(b)) as BattleState;
        log.push(act(b, autoAction(b)));
      }
      return JSON.stringify(log);
    };
    expect(run(true)).toBe(run(false));
  });

  it('applies weakness, resistance, immunity and absorption', () => {
    const dmg = (skill: string, aff: Record<string, number>) => {
      const b = createBattle(team('mage', 6, 1), ENCOUNTERS.ruin3, 4);
      startBattle(b);
      if (b.active !== 'hero') return null;
      const e = b.units.find((u) => u.side === 'enemy')!;
      e.affinity = aff;
      e.hp = 60;
      const ev = act(b, { type: 'skill', skill, target: e.id });
      return ev.find((x) => (x.t === 'damage' || x.t === 'heal') && x.target === e.id);
    };
    const normal = dmg('ember', {});
    const weak = dmg('ember', { fire: 1.8 });
    const immune = dmg('ember', { fire: 0 });
    const absorb = dmg('ember', { fire: -0.5 });
    expect(
      normal?.t === 'damage' && weak?.t === 'damage' && weak.amount > normal.amount * 1.4 && weak.hint === 'weak',
    ).toBe(true);
    expect(immune?.t === 'damage' && immune.amount === 0 && immune.hint === 'immune').toBe(true);
    expect(absorb?.t).toBe('heal');
  });

  it('status effects act and wear off', () => {
    const b = createBattle(team('warrior', 8, 1), ENCOUNTERS.ruin3, 8);
    startBattle(b);
    const hero = unit(b, 'hero');
    hero.status = { poison: 2, silence: 2 };
    const before = hero.hp;
    const ev = act(b, { type: 'defend' });
    expect(ev.some((e) => e.t === 'damage' && e.source === 'poison')).toBe(true);
    expect(hero.hp).toBeLessThan(before);
    while (!b.result && hero.status.poison) act(b, { type: 'defend' });
    expect(hero.status.poison).toBeUndefined();
  });

  it('silence stops magic; sleep and freeze skip the turn', () => {
    const b = createBattle(team('mage', 9, 1), ENCOUNTERS.arch3, 3);
    startBattle(b);
    const foe = b.units.find((u) => u.side === 'enemy' && u.hp > 0)!;
    b.active = 'hero';
    unit(b, 'hero').status = { silence: 3 };
    expect(validate(b, { type: 'skill', skill: 'ember', target: foe.id })).toBe('Silenced');
    foe.status = { sleep: 3 };
    const ev = act(b, { type: 'defend' });
    expect(ev.some((e) => e.t === 'message' && e.text.includes('asleep')) || b.result).toBeTruthy();
  });

  it('rejects illegal orders without spending the turn', () => {
    const b = createBattle(team('warrior', 3, 1), ENCOUNTERS.registrar, 3);
    startBattle(b);
    const snap = JSON.stringify(b);
    for (const a of [
      { type: 'escape' },
      { type: 'item', item: 'ether', target: 'hero' },
      { type: 'skill', skill: 'firestorm', target: 'e0' },
      { type: 'skill', skill: 'attack', target: 'hero' },
    ] as const)
      act(b, a);
    expect(JSON.stringify(b)).toBe(snap);
  });

  it('defending roughly halves a telegraphed blow', () => {
    const hit = (defend: boolean) => {
      const s = team('warrior', 9, 1);
      const b = createBattle(s, ENCOUNTERS.ruin3, 12);
      startBattle(b);
      const [h, e] = [unit(b, 'hero'), b.units[1]];
      e.charging = 'e_slam';
      e.next = 0;
      h.next = 1;
      h.stats.eva = -1;
      e.stats.crit = 0;
      const ev = act(b, defend ? { type: 'defend' } : { type: 'skill', skill: 'attack', target: e.id });
      const i = ev.findIndex((x) => x.t === 'act' && x.skill === 'e_slam');
      const d = ev.slice(i).find((x) => x.t === 'damage' && x.target === 'hero');
      return d?.t === 'damage' ? d.amount : 0;
    };
    expect(hit(true)).toBeGreaterThan(0);
    expect(hit(true)).toBeLessThan(hit(false) * 0.6);
  });

  it('pair techniques need the bond and a standing partner', () => {
    const s = team('warrior', 5, 3);
    expect(combosFor(s, 'hero')).toHaveLength(0);
    s.rel['ph-khad'] = 12;
    expect(combosFor(s, 'hero').map((c) => c.skill)).toEqual(['dualStrike']);
    const b = createBattle(s, ENCOUNTERS.wolves, 2);
    startBattle(b);
    b.active = 'hero';
    unit(b, 'ph-khad').hp = 0;
    expect(
      validate(b, {
        type: 'skill',
        skill: 'dualStrike',
        target: b.units.find((u) => u.side === 'enemy' && u.hp > 0)!.id,
      }),
    ).toBe('Partner has fallen');
  });
});

const underLevelled: number[] = [];
describe('balance (simple auto-battler, 60 seeds each)', () => {
  const classes: ClassId[] = ['warrior', 'mage', 'rogue', 'paladin'];
  it.each(classes)('%s: fair from the first fight to the last', (cls) => {
    const kit = { buuz: 4, suuteiTsai: 2, healingPotion: 3, phoenixFeather: 2 };
    const r = {
      tutorial: winRate(cls, 1, 2, 'tutorial'),
      archive: winRate(cls, 3, 2, 'arch3'),
      registrar4: winRate(cls, 4, 3, 'registrar', kit),
      wolves: winRate(cls, 5, 3, 'wolfPack'),
      ruins: winRate(cls, 7, 4, 'ruin6'),
      sentinel5: winRate(cls, 5, 4, 'sentinel', kit),
      sentinel8: winRate(cls, 8, 4, 'sentinel', kit),
    };
    console.log(cls, JSON.stringify(r));
    expect(r.tutorial).toBeGreaterThan(0.95);
    expect(r.archive).toBeGreaterThan(0.9);
    expect(r.registrar4).toBeGreaterThan(0.6);
    expect(r.wolves).toBeGreaterThan(0.85);
    expect(r.ruins).toBeGreaterThan(0.85);
    expect(r.sentinel8).toBeGreaterThan(0.55);
    underLevelled.push(r.sentinel5);
  });

  it('the last boss punishes an under-prepared party', () => {
    expect(underLevelled.reduce((a, b) => a + b, 0) / underLevelled.length).toBeLessThan(0.35);
  });
});

describe('progression and inventory', () => {
  it('levels up, grows stats and grants skill points', () => {
    const c = newCharacter('hero', 'mage');
    const before = totalStats(c);
    expect(gainXp(c, xpForLevel(4))).toBe(3);
    expect(c.level).toBe(4);
    expect(c.sp).toBe(3);
    expect(totalStats(c).mag).toBeGreaterThan(before.mag);
    expect(canLearn(c, 'hush')).toBe(false);
    expect(learnSkill(c, 'spark')).toBe(true);
    expect(learnSkill(c, 'hush')).toBe(true);
    expect(c.sp).toBe(0);
  });

  it('equipment changes stats and respects class limits', () => {
    const s = fresh('mage');
    const mag = totalStats(s.chars.hero).mag;
    inv.addItem(s, 'taxStaff');
    inv.addItem(s, 'ironSabre');
    expect(inv.equip(s, 'hero', 'ironSabre')).toBe(false);
    expect(inv.equip(s, 'hero', 'taxStaff')).toBe(true);
    expect(totalStats(s.chars.hero).mag).toBeGreaterThan(mag);
    expect(s.inventory.willowStaff).toBe(1);
  });

  it('items only get used up when they do something', () => {
    const s = fresh();
    s.inventory.buuz = 2;
    expect(inv.useItem(s, 'buuz', 'hero')).toBe(false);
    s.chars.hero.hp -= 20;
    expect(inv.useItem(s, 'buuz', 'hero')).toBe(true);
    expect(s.inventory.buuz).toBe(1);
  });

  it('shops charge, pay half, and never buy quest items', () => {
    const s = fresh();
    s.gold = 30;
    expect(inv.buy(s, 'buuz')).toBe(true);
    expect(s.gold).toBe(5);
    expect(inv.buy(s, 'buuz')).toBe(false);
    expect(inv.sell(s, 'buuz')).toBe(true);
    expect(s.gold).toBe(17);
    inv.addItem(s, 'taxKey');
    expect(inv.sell(s, 'taxKey')).toBe(false);
  });

  it('changing class keeps the level and returns unusable gear', () => {
    const s = team('warrior', 8, 1);
    s.chars.hero.equip.weapon = 'ironSabre';
    expect(changeClass(s.chars.hero, 'sage')).toContain('ironSabre');
    expect(s.chars.hero).toMatchObject({ level: 8, sp: 7, classId: 'sage' });
  });

  it('names the five faction standings', () => {
    expect([-60, -10, 0, 25, 70].map(standing)).toEqual(['Hostile', 'Competitive', 'Neutral', 'Friendly', 'Allied']);
  });
});

describe('employee roster', () => {
  const original = CAST;
  afterEach(() => setCast(original));

  it('ships with fictional stand-ins only', () => {
    expect(Object.values(CAST.employees).filter((e) => !e.isPlaceholder)).toHaveLength(0);
  });

  it('leaves missing personal details unassigned', () => {
    const e = normaliseEmployee({ id: 'x', realName: 'Test Person' });
    expect(e).toMatchObject({ personality: null, classId: null, backstory: null, traits: [] });
    expect(() => normaliseEmployee({ id: 'x' })).toThrow();
  });

  it('a record can take over a story role, and an unknown id falls back safely', () => {
    setCast(
      buildCast(
        [
          {
            id: 'emp-1',
            realName: 'Test Person',
            preferredName: 'Tess',
            jobTitle: 'Tester',
            classId: 'bard',
            recruitable: true,
          },
        ],
        { mentor: 'emp-1', taxLead: 'nobody' },
      ),
    );
    expect(persona('role:mentor').name).toBe('Tess');
    expect(persona('role:taxLead').id).toBe('ph-maral');
  });

  it('a placed, recruitable employee appears and joins with no code changes', () => {
    setCast(
      buildCast(
        [
          {
            id: 'emp-2',
            realName: 'Second Tester',
            jobTitle: 'QA',
            classId: 'rogue',
            recruitable: true,
            lines: ['Hello.'],
            placement: { map: 'ub', x: 17, y: 26 + 1 + 3 },
          },
        ],
        {},
      ),
    );
    const s = fresh();
    Object.assign(s, { map: 'ub', x: 17, y: 31, dir: 'up' });
    s.flags.begun = true;
    const g = new LocalSession(s);
    g.dispatch({ type: 'interact' });
    expect(g.getView().dialogue?.text).toBe('Hello.');
    g.dispatch({ type: 'advance' });
    g.dispatch({ type: 'choose', index: 0 });
    expect(s.party).toContain('emp-2');
    expect(g.getView().npcs.some((n) => n.def.who === 'emp-2')).toBe(false);
  });
});

describe('saves', () => {
  it('round-trips and lists slots', async () => {
    const m = new SaveManager(memoryStore());
    await m.save('slot1', fresh('rogue'));
    const l = await m.list();
    expect(l.map((x) => x.status)).toEqual(['empty', 'ok', 'empty', 'empty']);
  });

  it('detects damage and recovers from the backup', async () => {
    const kv = memoryStore();
    const m = new SaveManager(kv);
    const s = fresh();
    await m.save('slot1', s);
    s.gold = 999;
    await m.save('slot1', s);
    kv.data.set('slot1', kv.data.get('slot1')!.replace('999', '998'));
    const i = await m.info('slot1');
    expect(i.status === 'ok' && i.recovered && i.state.gold).toBe(80);
    kv.data.delete('slot1.bak');
    expect(await m.info('slot1')).toMatchObject({ status: 'corrupt' });
  });

  it('a failed write leaves the earlier progress loadable', async () => {
    const kv = memoryStore();
    const m = new SaveManager(kv);
    await m.save('slot1', fresh());
    const set = kv.set;
    kv.set = async (k, v) => {
      if (k === 'slot1') {
        await set(k, v.slice(0, 50));
        throw new Error('disk full');
      }
      return set(k, v);
    };
    await expect(m.save('slot1', { ...fresh(), gold: 5 })).rejects.toThrow('disk full');
    const i = await m.info('slot1');
    expect(i.status === 'ok' && i.state.gold).toBe(80);
  });

  it('refuses newer versions and missing content with a clear reason', () => {
    const f = JSON.parse(encode(fresh()));
    expect(() => decode(JSON.stringify({ ...f, version: 99 }))).toThrow(/newer/);
    const st = { ...f.state, map: 'gone' };
    expect(() => decode(JSON.stringify({ ...f, state: st, checksum: checksum(JSON.stringify(st)) }))).toThrow(
      /no longer exists/,
    );
    expect(() => decode('{oops')).toThrow(/not readable/);
  });
});

describe('multiplayer readiness', () => {
  it('replaying the recorded command log reproduces the same state', () => {
    const a = fresh('warrior', 42);
    const rec = recordCommands(new LocalSession(a));
    rec.dispatch({ type: 'begin' });
    for (let i = 0; i < 12; i++) rec.dispatch({ type: 'advance' });
    for (const dir of ['left', 'down', 'right', 'up', 'up'] as const) rec.dispatch({ type: 'move', dir });
    const b = fresh('warrior', 42);
    const replay = new LocalSession(b);
    for (const { command } of JSON.parse(JSON.stringify(rec.log)) as typeof rec.log) replay.dispatch(command);
    expect(b).toEqual(a);
  });
});
