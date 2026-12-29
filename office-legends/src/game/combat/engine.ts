import { charName, combosFor, equipTraits, totalStats } from '../characters/stats';
import { Rng } from '../core/rng';
import {
  AILMENTS,
  type Element,
  type EncounterDef,
  type EnemyDef,
  type GameState,
  type SkillDef,
  type Stats,
  type StatusId,
} from '../core/types';
import { SKILLS } from '../data/classes/skills';
import { ENEMIES } from '../data/enemies/enemies';
import { ITEMS } from '../data/items/items';

/**
 * Turn-based battle rules. State is plain JSON and every roll comes from its seed, so a battle can be
 * replayed or synchronised from its start state and the list of actions.
 */
export interface Unit {
  id: string;
  ref: string;
  name: string;
  side: 'party' | 'enemy';
  stats: Stats;
  hp: number;
  mp: number;
  next: number;
  status: Partial<Record<StatusId, number>>;
  affinity: Partial<Record<Element, number>>;
  immune: StatusId[];
  attackElement: Element;
  skills: string[];
  combos: { skill: string; partner: string }[];
  defending: boolean;
  turns: number;
  phase: number;
  stance: number;
  charging: string | null;
  stolen: boolean;
}

export interface BattleState {
  encounter: string;
  units: Unit[];
  items: Record<string, number>;
  seed: number;
  canEscape: boolean;
  escapeTries: number;
  active: string | null;
  result: null | 'victory' | 'defeat' | 'escaped';
  itemsUsed: Record<string, number>;
  itemsGained: Record<string, number>;
}

export type Action =
  | { type: 'skill'; skill: string; target?: string }
  | { type: 'item'; item: string; target: string }
  | { type: 'defend' }
  | { type: 'escape' };

export type BattleEvent =
  | { t: 'turn'; unit: string }
  | { t: 'act'; unit: string; name: string; skill?: string; targets: string[]; partner?: string }
  | {
      t: 'damage';
      target: string;
      amount: number;
      hp: number;
      crit?: boolean;
      hint?: 'weak' | 'resist' | 'immune';
      source?: StatusId;
      element?: Element;
    }
  | { t: 'heal'; target: string; amount: number; hp: number }
  | { t: 'mp'; target: string; mp: number; gained?: number }
  | { t: 'miss'; target: string }
  | { t: 'status'; target: string; status: StatusId; on: boolean }
  | { t: 'ko'; target: string }
  | { t: 'revive'; target: string; hp: number }
  | { t: 'message'; text: string; boss?: boolean }
  | { t: 'end'; result: 'victory' | 'defeat' | 'escaped' };

const MAGIC_KINDS = ['magic', 'heal', 'support'];
const INCAPACITATED: StatusId[] = ['freeze', 'sleep', 'stun'];

export function createBattle(state: GameState, enc: EncounterDef, seed: number): BattleState {
  const rng = new Rng(seed);
  const units: Unit[] = state.party.map((id) => {
    const ch = state.chars[id];
    const tr = equipTraits(ch);
    return {
      id,
      ref: id,
      name: charName(state, id),
      side: 'party',
      stats: totalStats(ch),
      hp: ch.hp,
      mp: ch.mp,
      next: 0,
      status: {},
      affinity: tr.resist,
      immune: tr.immune,
      attackElement: tr.element,
      skills: [...ch.skills],
      combos: combosFor(state, id).map(({ skill, partner }) => ({ skill, partner })),
      defending: false,
      turns: 0,
      phase: -1,
      stance: -1,
      charging: null,
      stolen: false,
    };
  });
  const count: Record<string, number> = {};
  enc.enemies.forEach((ref, i) => {
    const e = ENEMIES[ref];
    count[ref] = (count[ref] ?? 0) + 1;
    const dup = enc.enemies.filter((x) => x === ref).length > 1;
    units.push({
      id: `e${i}`,
      ref,
      name: dup ? `${e.name} ${'ABCD'[count[ref] - 1]}` : e.name,
      side: 'enemy',
      stats: { ...e.stats },
      hp: e.stats.hp,
      mp: 0,
      next: 0,
      status: {},
      affinity: { ...e.affinity },
      immune: e.immune ?? [],
      attackElement: 'none',
      skills: [],
      combos: [],
      defending: false,
      turns: 0,
      phase: -1,
      stance: -1,
      charging: null,
      stolen: false,
    });
  });
  for (const u of units) u.next = (1000 / u.stats.spd) * (0.85 + rng.next() * 0.3);
  const items: Record<string, number> = {};
  for (const [id, n] of Object.entries(state.inventory)) if (ITEMS[id]?.use) items[id] = n;
  return {
    encounter: enc.id,
    units,
    items,
    seed: rng.seed,
    canEscape: enc.canEscape ?? true,
    escapeTries: 0,
    active: null,
    result: null,
    itemsUsed: {},
    itemsGained: {},
  };
}

export const unit = (b: BattleState, id: string): Unit => b.units.find((u) => u.id === id)!;
const alive = (b: BattleState, side: Unit['side']) => b.units.filter((u) => u.side === side && u.hp > 0);
const enemyDef = (u: Unit): EnemyDef => ENEMIES[u.ref];
const speed = (u: Unit) => Math.max(1, u.stats.spd * (u.status.spdUp ? 1.4 : 1) * (u.status.spdDown ? 0.65 : 1));

/** Predicted order of the next `n` turns, assuming ordinary actions. */
export function turnOrder(b: BattleState, n = 7): string[] {
  const sim = b.units.filter((u) => u.hp > 0).map((u) => ({ id: u.id, next: u.next, step: 1000 / speed(u) }));
  const out: string[] = [];
  while (out.length < n && sim.length) {
    const u = sim.reduce((a, c) => (c.next < a.next ? c : a));
    out.push(u.id);
    u.next += u.step;
  }
  return out;
}

/** Why a skill cannot be used now, or null when it can. */
export function blockedReason(b: BattleState, u: Unit, skillId: string): string | null {
  const sk = SKILLS[skillId];
  if (sk.mp > u.mp) return 'Not enough MP';
  if (u.status.silence && MAGIC_KINDS.includes(sk.kind)) return 'Silenced';
  if (sk.hpCost && u.hp <= Math.ceil(u.stats.hp * sk.hpCost)) return 'Not enough HP';
  const combo = u.combos.find((c) => c.skill === skillId);
  if (combo) {
    const p = unit(b, combo.partner);
    if (!p || p.hp <= 0) return 'Partner has fallen';
    if (INCAPACITATED.some((x) => p.status[x])) return 'Partner cannot move';
  }
  return null;
}

class Resolver {
  events: BattleEvent[] = [];
  rng: Rng;
  constructor(private b: BattleState) {
    this.rng = new Rng(b.seed);
  }

  finish(): BattleEvent[] {
    this.b.seed = this.rng.seed;
    return this.events;
  }

  emit(e: BattleEvent) {
    this.events.push(e);
  }

  hurt(t: Unit, amount: number, extra: Partial<Extract<BattleEvent, { t: 'damage' }>> = {}) {
    t.hp = Math.max(0, t.hp - amount);
    this.emit({ t: 'damage', target: t.id, amount, hp: t.hp, ...extra });
    if (t.hp === 0) {
      t.status = {};
      t.charging = null;
      t.defending = false;
      this.emit({ t: 'ko', target: t.id });
    } else {
      if (t.status.sleep && !extra.source) this.clear(t, 'sleep');
      this.checkPhase(t);
    }
  }

  heal(t: Unit, amount: number) {
    const n = Math.min(amount, t.stats.hp - t.hp);
    t.hp += n;
    this.emit({ t: 'heal', target: t.id, amount: n, hp: t.hp });
  }

  clear(t: Unit, s: StatusId) {
    if (t.status[s] === undefined) return;
    delete t.status[s];
    this.emit({ t: 'status', target: t.id, status: s, on: false });
  }

  apply(t: Unit, s: StatusId, turns: number) {
    if (t.hp <= 0 || t.immune.includes(s)) return;
    // Opposites cancel instead of stacking.
    const opposite: Partial<Record<StatusId, StatusId>> = {
      atkUp: 'atkDown',
      atkDown: 'atkUp',
      defUp: 'defDown',
      defDown: 'defUp',
      spdUp: 'spdDown',
      spdDown: 'spdUp',
    };
    const opp = opposite[s];
    if (opp && t.status[opp]) return this.clear(t, opp);
    t.status[s] = Math.max(t.status[s] ?? 0, turns);
    this.emit({ t: 'status', target: t.id, status: s, on: true });
  }

  checkPhase(u: Unit) {
    if (u.side !== 'enemy') return;
    const phases = enemyDef(u).phases ?? [];
    const nextPhase = phases[u.phase + 1];
    if (nextPhase && u.hp / u.stats.hp <= nextPhase.below) {
      u.phase++;
      u.turns = 0;
      u.charging = null;
      this.emit({ t: 'message', text: nextPhase.warn, boss: true });
      nextPhase.grant?.forEach((g) => this.apply(u, g.status, g.turns));
    }
  }

  hits(a: Unit, t: Unit, sk: SkillDef): boolean {
    if (INCAPACITATED.some((s) => t.status[s])) return true;
    const acc = a.stats.acc * (a.status.blind ? 0.55 : 1) + (sk.accBonus ?? 0);
    const eva = t.stats.eva + (t.status.stealth ? 0.4 : 0);
    // Magic is easier to land, and Blind only affects physical attacks.
    if (sk.kind === 'magic') return this.rng.chance(0.98 + (sk.accBonus ?? 0) - eva * 0.5);
    return this.rng.chance(acc - eva);
  }

  damage(a: Unit, t: Unit, sk: SkillDef): void {
    const physical = sk.kind === 'physical';
    const el: Element = sk.element ?? (physical ? a.attackElement : 'none');
    const power =
      (physical
        ? a.stats.atk * (a.status.atkUp ? 1.3 : 1) * (a.status.atkDown ? 0.7 : 1) * (a.status.burn ? 0.85 : 1)
        : a.stats.mag * (a.status.magUp ? 1.3 : 1)) * sk.power;
    const guard =
      (physical ? t.stats.def : t.stats.def * 0.45 + t.stats.mag * 0.45) *
      (t.status.defUp ? 1.45 : 1) *
      (t.status.defDown ? 0.65 : 1);
    const mult = t.affinity[el] ?? 1;
    const crit = physical && (!!a.status.stealth || this.rng.chance(a.stats.crit + (sk.critBonus ?? 0)));
    const base = ((power * power) / (power + guard)) * 1.15;
    let n = Math.round(
      base * Math.abs(mult) * (crit ? 1.6 : 1) * (t.defending ? 0.45 : 1) * (0.92 + this.rng.next() * 0.16),
    );
    if (mult === 0) return this.emit({ t: 'damage', target: t.id, amount: 0, hp: t.hp, hint: 'immune', element: el });
    n = Math.max(1, n);
    if (mult < 0) return this.heal(t, n);
    const hint = mult >= 1.2 ? 'weak' : mult <= 0.8 ? 'resist' : undefined;
    this.hurt(t, n, { crit, hint, element: el });
    if (sk.drain && a.hp > 0) this.heal(a, Math.round(n * sk.drain));
  }

  useSkill(a: Unit, sk: SkillDef, targetId?: string, partner?: string) {
    const foes = alive(this.b, a.side === 'party' ? 'enemy' : 'party');
    const friends = alive(this.b, a.side);
    let targets: Unit[];
    switch (sk.target) {
      case 'self':
        targets = [a];
        break;
      case 'allies':
        targets = friends;
        break;
      case 'enemies':
        targets = foes;
        break;
      case 'ally':
        targets = [this.b.units.find((u) => u.id === targetId && u.side === a.side && (u.hp > 0 || sk.revive)) ?? a];
        break;
      // A single-target attack may be aimed at anyone when confusion picks for you.
      default:
        targets = [this.b.units.find((u) => u.id === targetId && u.hp > 0) ?? foes[0]].filter(Boolean);
    }
    if (!targets.length) return;
    this.emit({ t: 'act', unit: a.id, name: sk.name, skill: sk.id, targets: targets.map((t) => t.id), partner });
    if (sk.mp && a.side === 'party') {
      a.mp -= sk.mp;
      this.emit({ t: 'mp', target: a.id, mp: a.mp });
    }
    if (sk.hpCost) {
      const n = Math.ceil(a.stats.hp * sk.hpCost);
      a.hp = Math.max(1, a.hp - n);
      this.emit({ t: 'damage', target: a.id, amount: n, hp: a.hp });
    }
    const helper = partner ? unit(this.b, partner) : null;
    for (const t of targets) {
      if (sk.kind === 'heal') {
        if (sk.revive && t.hp <= 0) {
          t.hp = Math.ceil(t.stats.hp * 0.4);
          t.next = Math.max(...this.b.units.map((u) => u.next));
          this.emit({ t: 'revive', target: t.id, hp: t.hp });
        } else {
          if (sk.cleanse) AILMENTS.forEach((s) => this.clear(t, s));
          this.heal(t, Math.round((a.stats.mag * (a.status.magUp ? 1.3 : 1) * 1.35 + 6) * sk.power));
        }
      } else if (sk.power > 0) {
        for (let i = 0; i < (sk.hits ?? 1) && t.hp > 0; i++) {
          // In a pair technique the second blow lands with the partner's strength.
          const striker = helper && i % 2 === 1 ? helper : a;
          if (this.hits(striker, t, sk)) this.damage(striker, t, sk);
          else this.emit({ t: 'miss', target: t.id });
        }
      }
      const landed = sk.kind === 'support' || this.lastLanded(t.id);
      if (landed)
        for (const i of sk.inflict ?? []) {
          if (t.hp > 0 && this.rng.chance(i.chance)) this.apply(t, i.status, i.turns);
          else if (sk.kind === 'support' && t.hp > 0 && !t.status[i.status]) this.emit({ t: 'miss', target: t.id });
        }
      for (const g of sk.grant ?? []) this.apply(t, g.status, g.turns);
      if (sk.steal && t.side === 'enemy' && a.side === 'party') this.steal(t);
    }
    if (a.status.stealth && sk.kind === 'physical') this.clear(a, 'stealth');
    if (helper) helper.next += 500 / speed(helper);
  }

  private lastLanded(id: string) {
    for (let i = this.events.length - 1; i >= 0; i--) {
      const e = this.events[i];
      if (e.t === 'miss' && e.target === id) return false;
      if (e.t === 'damage' && e.target === id) return e.hint !== 'immune';
      if (e.t === 'act') return false;
    }
    return false;
  }

  private steal(t: Unit) {
    const item = enemyDef(t).steal;
    if (t.stolen || !item) return this.emit({ t: 'message', text: 'Nothing left to take.' });
    if (!this.rng.chance(0.6)) return this.emit({ t: 'message', text: 'Couldn’t get a hold of anything.' });
    t.stolen = true;
    this.b.itemsGained[item] = (this.b.itemsGained[item] ?? 0) + 1;
    this.emit({ t: 'message', text: `Stole ${ITEMS[item].name}!` });
  }

  item(a: Unit, itemId: string, targetId: string) {
    const it = ITEMS[itemId];
    const t = unit(this.b, targetId);
    this.b.items[itemId]--;
    this.b.itemsUsed[itemId] = (this.b.itemsUsed[itemId] ?? 0) + 1;
    this.emit({ t: 'act', unit: a.id, name: it.name, targets: [t.id] });
    const use = it.use!;
    if (use.revive) {
      if (t.hp <= 0) {
        t.hp = Math.ceil(t.stats.hp * use.revive);
        t.next = Math.max(...this.b.units.map((u) => u.next));
        this.emit({ t: 'revive', target: t.id, hp: t.hp });
      }
      return;
    }
    if (t.hp <= 0) return;
    const hp = (use.hp ?? 0) + Math.floor(t.stats.hp * (use.hpPct ?? 0));
    if (hp) this.heal(t, hp);
    if (use.mp) {
      const before = t.mp;
      t.mp = Math.min(t.stats.mp, t.mp + use.mp);
      this.emit({ t: 'mp', target: t.id, mp: t.mp, gained: t.mp - before });
    }
    if (use.cure) (use.cure === 'all' ? [...AILMENTS] : use.cure).forEach((s) => this.clear(t, s));
    use.grant?.forEach((g) => this.apply(t, g.status, g.turns));
  }

  /** Damage over time and countdown, once at the end of a unit's own turn. */
  endTurn(u: Unit, delay = 1) {
    u.next += (1000 / speed(u)) * delay;
    u.turns++;
    if (u.hp > 0 && u.status.poison) this.hurt(u, Math.max(1, Math.round(u.stats.hp * 0.07)), { source: 'poison' });
    if (u.hp > 0 && u.status.burn) this.hurt(u, Math.max(1, Math.round(u.stats.hp * 0.05)), { source: 'burn' });
    if (u.hp > 0 && u.status.regen) this.heal(u, Math.round(u.stats.hp * (enemyDef(u)?.boss ? 0.02 : 0.08)));
    for (const s of Object.keys(u.status) as StatusId[]) {
      u.status[s]!--;
      if (u.status[s]! <= 0) this.clear(u, s);
    }
    this.checkEnd();
  }

  checkEnd(): boolean {
    if (this.b.result) return true;
    const r = !alive(this.b, 'party').length ? 'defeat' : !alive(this.b, 'enemy').length ? 'victory' : null;
    if (r) {
      this.b.result = r;
      this.b.active = null;
      this.emit({ t: 'end', result: r });
    }
    return !!r;
  }

  enemyTurn(u: Unit) {
    const def = enemyDef(u);
    const phase = u.phase >= 0 ? def.phases![u.phase] : undefined;
    if (phase?.useStances && def.stances && u.turns % (def.stanceTurns ?? 3) === 0) {
      u.stance = (u.stance + 1) % def.stances.length;
      const st = def.stances[u.stance];
      u.affinity = { ...def.affinity, ...st.affinity };
      this.emit({ t: 'message', text: st.warn, boss: true });
    }
    if (u.charging) {
      const sk = SKILLS[u.charging];
      u.charging = null;
      return this.useSkill(u, sk, this.aim(u)?.id);
    }
    const charge = phase?.charge ?? (phase ? undefined : def.charge);
    if (charge && u.turns > 0 && u.turns % charge.every === charge.every - 1) {
      u.charging = charge.skill;
      return this.emit({ t: 'message', text: charge.warn, boss: true });
    }
    const friends = alive(this.b, 'enemy');
    const options = (phase?.pattern ?? def.pattern).filter((p) => {
      if (u.status.silence && MAGIC_KINDS.includes(SKILLS[p.skill].kind)) return false;
      if (p.when === 'hurt') return friends.some((f) => f.hp < f.stats.hp * 0.5);
      if (p.when === 'opening') return u.turns < 2 && friends.length > 1;
      if (p.when === 'alone') return friends.length === 1;
      return true;
    });
    const sk = options.length ? SKILLS[this.rng.weighted(options, (o) => o.weight).skill] : SKILLS.e_claw;
    const target =
      sk.target === 'ally' ? friends.reduce((a, f) => (f.hp / f.stats.hp < a.hp / a.stats.hp ? f : a)) : this.aim(u);
    this.useSkill(u, sk, target?.id);
  }

  /** Enemies prefer whoever is easiest to see: defenders draw attention, stealth sheds it. */
  aim(u: Unit): Unit | undefined {
    const foes = alive(this.b, u.side === 'party' ? 'enemy' : 'party');
    return foes.length ? this.rng.weighted(foes, (f) => (f.status.stealth ? 0.2 : f.defending ? 1.6 : 1)) : undefined;
  }

  /** Run until a party member needs an order, or the battle ends. */
  advance() {
    const b = this.b;
    for (let guard = 0; guard < 500; guard++) {
      if (this.checkEnd()) return;
      const u = b.units.filter((x) => x.hp > 0).reduce((a, c) => (c.next < a.next ? c : a));
      b.active = u.id;
      u.defending = false;
      this.emit({ t: 'turn', unit: u.id });
      const stuck = INCAPACITATED.find((s) => u.status[s]);
      if (stuck || (u.status.paralysis && this.rng.chance(0.35))) {
        const why = { freeze: 'is frozen solid', sleep: 'is fast asleep', stun: 'is stunned' } as Record<
          string,
          string
        >;
        this.emit({ t: 'message', text: `${u.name} ${stuck ? why[stuck] : 'is paralysed and cannot move'}!` });
        this.endTurn(u);
      } else if (u.status.confusion && this.rng.chance(0.6)) {
        this.emit({ t: 'message', text: `${u.name} is confused!` });
        this.useSkill(u, SKILLS.attack, this.rng.pick(b.units.filter((x) => x.hp > 0)).id);
        this.endTurn(u);
      } else if (u.side === 'enemy') {
        this.enemyTurn(u);
        this.endTurn(u);
      } else return;
    }
    throw new Error('Battle did not settle');
  }

  escape(u: Unit) {
    const b = this.b;
    b.escapeTries++;
    const avg = (l: Unit[]) => l.reduce((n, x) => n + speed(x), 0) / l.length;
    const p = 0.5 + (avg(alive(b, 'party')) - avg(alive(b, 'enemy'))) * 0.04 + b.escapeTries * 0.15;
    if (this.rng.chance(p)) {
      b.result = 'escaped';
      b.active = null;
      this.emit({ t: 'message', text: 'Got away safely!' });
      this.emit({ t: 'end', result: 'escaped' });
    } else {
      this.emit({ t: 'message', text: 'Couldn’t get away!' });
      this.endTurn(u);
    }
  }
}

export function startBattle(b: BattleState): BattleEvent[] {
  const r = new Resolver(b);
  r.advance();
  return r.finish();
}

/** Validate an order for the active party member. Returns an error message, or null when legal. */
export function validate(b: BattleState, action: Action): string | null {
  const u = b.active ? unit(b, b.active) : null;
  if (b.result || !u || u.side !== 'party') return 'Not your turn';
  if (action.type === 'skill') {
    if (
      action.skill !== 'attack' &&
      !u.skills.includes(action.skill) &&
      !u.combos.some((c) => c.skill === action.skill)
    )
      return 'Unknown skill';
    const sk = SKILLS[action.skill];
    if (sk.target === 'enemy') {
      const t = b.units.find((x) => x.id === action.target);
      if (!t || t.side !== 'enemy' || t.hp <= 0) return 'Bad target';
    }
    return blockedReason(b, u, action.skill);
  }
  if (action.type === 'item') {
    if (!b.items[action.item]) return 'None left';
    const t = b.units.find((x) => x.id === action.target);
    if (!t || t.side !== 'party') return 'Bad target';
    const revive = !!ITEMS[action.item].use?.revive;
    if (revive !== t.hp <= 0) return revive ? 'They are still standing' : 'They have fallen';
  }
  if (action.type === 'escape' && !b.canEscape) return 'There is no way out';
  return null;
}

export function act(b: BattleState, action: Action): BattleEvent[] {
  const err = validate(b, action);
  if (err) return [{ t: 'message', text: err }];
  const r = new Resolver(b);
  const u = unit(b, b.active!);
  if (action.type === 'escape') r.escape(u);
  else {
    let delay = 1;
    if (action.type === 'defend') {
      u.defending = true;
      u.mp = Math.min(u.stats.mp, u.mp + 2);
      r.emit({ t: 'act', unit: u.id, name: 'Defend', targets: [u.id] });
      r.emit({ t: 'mp', target: u.id, mp: u.mp });
    } else if (action.type === 'item') r.item(u, action.item, action.target);
    else {
      const sk = SKILLS[action.skill];
      delay = sk.delay ?? 1;
      r.useSkill(u, sk, action.target, u.combos.find((c) => c.skill === sk.id)?.partner);
    }
    if (!r.checkEnd()) r.endTurn(u, delay);
  }
  if (!b.result) r.advance();
  return r.finish();
}

export interface Spoils {
  xp: number;
  gold: number;
  items: Record<string, number>;
}

export function spoils(b: BattleState): Spoils {
  const rng = new Rng(b.seed ^ 0x5eed);
  const out: Spoils = { xp: 0, gold: 0, items: {} };
  for (const u of b.units.filter((x) => x.side === 'enemy')) {
    const d = enemyDef(u);
    out.xp += d.xp;
    out.gold += d.gold;
    for (const l of d.loot) if (rng.chance(l.chance)) out.items[l.item] = (out.items[l.item] ?? 0) + 1;
  }
  return out;
}

/** Simple policy used for auto-battle in tests and balance checks. */
export function autoAction(b: BattleState): Action {
  const u = unit(b, b.active!);
  const party = b.units.filter((x) => x.side === 'party');
  const foes = alive(b, 'enemy');
  const usable = (id: string) => !blockedReason(b, u, id);
  const all = [...u.skills, ...u.combos.map((c) => c.skill)].filter(usable).map((x) => SKILLS[x]);
  const down = party.find((x) => x.hp <= 0);
  if (down) {
    const rev = all.find((x) => x.revive);
    if (rev) return { type: 'skill', skill: rev.id, target: down.id };
    if (b.items.phoenixFeather) return { type: 'item', item: 'phoenixFeather', target: down.id };
  }
  if (foes.some((f) => f.charging) && u.hp < u.stats.hp * 0.8) return { type: 'defend' };
  const weak = party.filter((x) => x.hp > 0).reduce((a, x) => (x.hp / x.stats.hp < a.hp / a.stats.hp ? x : a));
  if (weak.hp < weak.stats.hp * 0.5) {
    const h = all.find((x) => x.kind === 'heal' && !x.revive);
    if (h) return { type: 'skill', skill: h.id, target: weak.id };
    const it = ['healingPotion', 'lunchBox', 'tsuivan', 'buuz', 'khuushuur', 'suuteiTsai'].find((i) => b.items[i]);
    if (it && weak.hp < weak.stats.hp * 0.4) return { type: 'item', item: it, target: weak.id };
  }
  const target = foes.reduce((a, f) => (f.hp < a.hp ? f : a));
  const value = (x: SkillDef) => {
    const el = x.element ?? (x.kind === 'physical' ? u.attackElement : 'none');
    const stat = x.kind === 'physical' ? u.stats.atk : u.stats.mag;
    const on = x.target === 'enemies' ? foes : [target];
    return on.reduce((n, f) => n + stat * x.power * (x.hits ?? 1) * (f.affinity[el] ?? 1), 0) / (x.delay ?? 1);
  };
  const best = [SKILLS.attack, ...all.filter((x) => x.power > 0 && x.kind !== 'heal')].reduce((a, x) =>
    value(x) > value(a) ? x : a,
  );
  return { type: 'skill', skill: best.id, target: target.id };
}
