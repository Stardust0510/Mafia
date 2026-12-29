import { describe, expect, it } from 'vitest';
import { CAST, resolveId } from '../../src/game/characters/cast';
import type { Cond, Step } from '../../src/game/core/types';
import { CLASSES } from '../../src/game/data/classes/classes';
import { COMBOS, SKILLS } from '../../src/game/data/classes/skills';
import { CITIZENS } from '../../src/game/data/characters/citizens';
import { ENCOUNTERS, ENEMIES } from '../../src/game/data/enemies/enemies';
import { ITEMS, SHOPS } from '../../src/game/data/items/items';
import { MAPS } from '../../src/game/data/maps';
import { QUESTS } from '../../src/game/data/quests/quests';
import { SCRIPTS } from '../../src/game/data/story/scripts';
import { compileMap, DELTA, inRect, isBlocked } from '../../src/game/world/worldMap';
import { fresh } from './helpers';

const who = (ref: string) => ref === 'hero' || !!CAST.employees[resolveId(ref)] || !!CITIZENS[ref];

function checkCond(c: Cond | undefined, at: string) {
  if (!c) return;
  if ('item' in c) expect(ITEMS[c.item], `${at}: item ${c.item}`).toBeTruthy();
  if ('kills' in c) expect(ENEMIES[c.kills], `${at}: enemy ${c.kills}`).toBeTruthy();
  if ('quest' in c) expect(QUESTS[c.quest], `${at}: quest ${c.quest}`).toBeTruthy();
  if ('visited' in c) expect(MAPS[c.visited], `${at}: map ${c.visited}`).toBeTruthy();
  if ('all' in c) c.all.forEach((x) => checkCond(x, at));
  if ('any' in c) c.any.forEach((x) => checkCond(x, at));
  if ('not' in c) checkCond(c.not, at);
}

function checkSteps(steps: Step[], at: string) {
  for (const s of steps) {
    const text = 'say' in s ? s.text : 'narrate' in s ? s.narrate : 'ask' in s ? s.ask : '';
    for (const [, role] of text.matchAll(/\{(\w+)\}/g))
      expect(role === 'hero' || role in CAST.roles, `${at}: {${role}}`).toBe(true);
    if ('say' in s) expect(who(s.say), `${at}: speaker ${s.say}`).toBe(true);
    if ('ask' in s)
      s.options.forEach((o) => {
        checkCond(o.if, at);
        checkSteps(o.then, at);
      });
    if ('if' in s) {
      checkCond(s.if, at);
      checkSteps(s.then, at);
      checkSteps(s.else ?? [], at);
    }
    if ('run' in s) expect(SCRIPTS[s.run], `${at}: script ${s.run}`).toBeTruthy();
    if ('give' in s) expect(ITEMS[s.give], `${at}: gives ${s.give}`).toBeTruthy();
    if ('take' in s) expect(ITEMS[s.take], `${at}: takes ${s.take}`).toBeTruthy();
    if ('quest' in s) expect(QUESTS[s.quest], `${at}: quest ${s.quest}`).toBeTruthy();
    if ('battle' in s) expect(ENCOUNTERS[s.battle], `${at}: battle ${s.battle}`).toBeTruthy();
    if ('shop' in s) expect(SHOPS[s.shop], `${at}: shop ${s.shop}`).toBeTruthy();
    if ('warp' in s) expect(MAPS[s.warp], `${at}: warp ${s.warp}`).toBeTruthy();
    if ('recruit' in s)
      expect(CAST.employees[resolveId(s.recruit)]?.classId, `${at}: recruit ${s.recruit} needs a class`).toBeTruthy();
  }
}

describe('content integrity', () => {
  it('story scripts only refer to things that exist', () => {
    for (const [id, s] of Object.entries(SCRIPTS)) checkSteps(s, id);
  });

  it('classes, enemies, items and quests are consistent', () => {
    for (const c of Object.values(CLASSES)) {
      for (const s of [...c.startSkills, ...c.tree.map((n) => n.skill)])
        expect(SKILLS[s], `${c.id}: ${s}`).toBeTruthy();
      for (const n of c.tree)
        for (const r of n.requires ?? [])
          expect(
            c.tree.some((x) => x.skill === r),
            `${c.id}: ${n.skill} needs ${r}`,
          ).toBe(true);
      for (const k of c.kits)
        for (const i of [...Object.values(k.equip), ...Object.keys(k.items)])
          expect(ITEMS[i!], `${c.id} kit: ${i}`).toBeTruthy();
      for (const k of c.kits)
        for (const i of Object.values(k.equip))
          expect(!ITEMS[i!].classes || ITEMS[i!].classes!.includes(c.id), `${c.id} cannot wear ${i}`).toBe(true);
    }
    for (const e of Object.values(ENEMIES)) {
      for (const p of [...e.pattern, ...(e.phases ?? []).flatMap((x) => x.pattern)])
        expect(SKILLS[p.skill], `${e.id}: ${p.skill}`).toBeTruthy();
      for (const i of [...e.loot.map((l) => l.item), ...(e.steal ? [e.steal] : [])])
        expect(ITEMS[i], `${e.id}: ${i}`).toBeTruthy();
    }
    for (const e of Object.values(ENCOUNTERS))
      for (const x of e.enemies) expect(ENEMIES[x], `${e.id}: ${x}`).toBeTruthy();
    for (const s of Object.values(SHOPS))
      for (const i of [...s.stock, ...(s.faction?.stock ?? [])]) expect(ITEMS[i], i).toBeTruthy();
    for (const c of COMBOS) expect(SKILLS[c.skill]).toBeTruthy();
    for (const q of Object.values(QUESTS)) q.stages.forEach((s) => checkCond(s.done, q.id));
  });

  it('the two organisations are separate buildings, reached only through the city', () => {
    const { office_1f, agency_1f, ub } = MAPS;
    const cityDoors = ub.exits!.map((e) => e.to);
    expect(cityDoors).toContain('office_1f');
    expect(cityDoors).toContain('agency_1f');
    for (const m of Object.values(MAPS)) {
      for (const e of m.exits ?? []) {
        if (m.id.startsWith('office_')) expect(e.to.startsWith('agency')).toBe(false);
        if (m.id.startsWith('agency_')) expect(e.to.startsWith('office')).toBe(false);
      }
    }
    expect(office_1f.exits!.some((e) => e.to === 'ub') && agency_1f.exits!.some((e) => e.to === 'ub')).toBe(true);
  });
});

describe.each(Object.keys(MAPS))('map %s', (id) => {
  const m = compileMap(id);
  const s = { ...fresh(), map: id, season: 'winter' as const };
  // Treat every story gate as open: this checks geometry, not story order.
  const open = new Set(['gate', 'sealedDoor', 'registrar', 'sentinel', 'brazierCold']);
  const free = (x: number, y: number) => {
    if (!isBlocked(s, m, x, y)) return true;
    return (
      (m.def.props ?? []).some((p) => open.has(p.kind) && inRect(x, y, p)) ||
      (m.def.blocks ?? []).some((b) => b.x === x && b.y === y)
    );
  };
  const arrivals = Object.values(MAPS).flatMap((o) =>
    (o.exits ?? []).filter((e) => e.to === id).map((e) => [e.tx, e.ty] as const),
  );

  it('has rectangular rows', () => {
    if (m.def.rows) for (const r of m.def.rows) expect(r.length).toBe(m.w);
  });

  it('every arrival, exit, person, chest and scripted prop is reachable', () => {
    expect(arrivals.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    const queue = [arrivals[0]];
    while (queue.length) {
      const [x, y] = queue.pop()!;
      const k = `${x},${y}`;
      if (seen.has(k) || !free(x, y)) continue;
      seen.add(k);
      for (const [dx, dy] of Object.values(DELTA)) queue.push([x + dx, y + dy] as const);
    }
    const near = (x: number, y: number, w = 1, h = 1) => {
      for (let i = x - 1; i <= x + w; i++)
        for (let j = y - 1; j <= y + h; j++) {
          const corner = (i < x || i >= x + w) && (j < y || j >= y + h);
          if (!corner && seen.has(`${i},${j}`)) return true;
        }
      return false;
    };
    for (const [x, y] of arrivals) expect(seen.has(`${x},${y}`), `arrival ${x},${y}`).toBe(true);
    for (const e of m.def.exits ?? []) {
      expect(near(e.x, e.y, e.w, e.h), `exit to ${e.to}`).toBe(true);
      expect(isBlocked({ ...s, map: e.to }, compileMap(e.to), e.tx, e.ty), `exit ${id}→${e.to} lands on a wall`).toBe(
        false,
      );
      checkCond(e.if, id);
    }
    for (const n of m.def.npcs ?? []) {
      expect(who(n.who), n.who).toBe(true);
      expect(isBlocked(s, m, n.x, n.y), `${n.who} stands in something at ${n.x},${n.y}`).toBe(false);
      const counter = (m.def.props ?? []).some(
        (p) => p.kind.startsWith('counter') && inRect(n.x, n.y + 1, p) && seen.has(`${n.x},${n.y + 2}`),
      );
      expect(near(n.x, n.y) || counter, `${n.who} unreachable`).toBe(true);
      checkSteps(n.script, `${id}/${n.who}`);
    }
    for (const c of m.def.chests ?? []) expect(near(c.x, c.y), `chest ${c.id}`).toBe(true);
    for (const p of m.def.props ?? [])
      if (p.script) {
        expect(near(p.x, p.y, p.w, p.h), `${p.kind} at ${p.x},${p.y}`).toBe(true);
        checkSteps(p.script, `${id}/${p.kind}`);
      }
    for (const t of m.def.triggers ?? []) checkSteps(t.script, `${id}/trigger`);
  });
});
