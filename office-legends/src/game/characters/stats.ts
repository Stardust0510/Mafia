import type { CharacterState, ClassId, Element, EquipSlot, GameState, Stats, StatusId } from '../core/types';
import { CLASSES } from '../data/classes/classes';
import { COMBOS, SKILLS } from '../data/classes/skills';
import { ITEMS } from '../data/items/items';
import { CAST, resolveId } from './cast';

export const MAX_LEVEL = 30;
/** Total XP needed to reach a level. */
export const xpForLevel = (level: number): number => Math.round(34 * (level - 1) ** 2 + 12 * (level - 1));

export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'armor', 'accessory'];

export function baseStats(classId: ClassId, level: number): Stats {
  const c = CLASSES[classId];
  const n = level - 1;
  const s = { ...c.base };
  for (const k of Object.keys(c.growth) as (keyof typeof c.growth)[]) s[k] = Math.floor(s[k] + c.growth[k] * n);
  s.crit += n * 0.002;
  return s;
}

export function totalStats(ch: CharacterState): Stats {
  const s = baseStats(ch.classId, ch.level);
  for (const slot of EQUIP_SLOTS) {
    const id = ch.equip[slot];
    if (id) for (const [k, v] of Object.entries(ITEMS[id]?.stats ?? {})) s[k as keyof Stats] += v;
  }
  return s;
}

export function equipTraits(ch: CharacterState): {
  element: Element;
  resist: Partial<Record<Element, number>>;
  immune: StatusId[];
} {
  const out = { element: 'none' as Element, resist: {} as Partial<Record<Element, number>>, immune: [] as StatusId[] };
  for (const slot of EQUIP_SLOTS) {
    const it = ch.equip[slot] ? ITEMS[ch.equip[slot]!] : undefined;
    if (!it) continue;
    if (it.element) out.element = it.element;
    for (const [e, m] of Object.entries(it.resist ?? {}))
      out.resist[e as Element] = (out.resist[e as Element] ?? 1) * m;
    out.immune.push(...(it.immune ?? []));
  }
  return out;
}

export function newCharacter(id: string, classId: ClassId, level = 1): CharacterState {
  const ch: CharacterState = {
    id,
    classId,
    level,
    xp: xpForLevel(level),
    sp: 0,
    hp: 1,
    mp: 1,
    skills: [...CLASSES[classId].startSkills],
    equip: { weapon: null, armor: null, accessory: null },
  };
  // Companions arrive with their points spent, so they are useful at once.
  ch.sp = level - 1;
  for (const node of CLASSES[classId].tree) learnSkill(ch, node.skill);
  if (id === 'hero') ch.sp = level - 1;
  const t = totalStats(ch);
  ch.hp = t.hp;
  ch.mp = t.mp;
  return ch;
}

export function canLearn(ch: CharacterState, skill: string): boolean {
  const node = CLASSES[ch.classId].tree.find((n) => n.skill === skill);
  return (
    !!node &&
    !ch.skills.includes(skill) &&
    ch.sp >= node.cost &&
    ch.level >= node.level &&
    (node.requires ?? []).every((r) => ch.skills.includes(r))
  );
}

export function learnSkill(ch: CharacterState, skill: string): boolean {
  if (!canLearn(ch, skill)) return false;
  ch.sp -= CLASSES[ch.classId].tree.find((n) => n.skill === skill)!.cost;
  ch.skills.push(skill);
  return true;
}

/** Returns levels gained. Max HP/MP growth is added to the current values. */
export function gainXp(ch: CharacterState, amount: number): number {
  const before = totalStats(ch);
  const from = ch.level;
  ch.xp += amount;
  while (ch.level < MAX_LEVEL && ch.xp >= xpForLevel(ch.level + 1)) {
    ch.level++;
    ch.sp++;
  }
  if (ch.level > from) {
    const after = totalStats(ch);
    ch.hp = Math.min(after.hp, ch.hp + after.hp - before.hp);
    ch.mp = Math.min(after.mp, ch.mp + after.mp - before.mp);
  }
  return ch.level - from;
}

/** Class change keeps level and refunds every skill point. */
export function changeClass(ch: CharacterState, classId: ClassId): string[] {
  ch.classId = classId;
  ch.skills = [...CLASSES[classId].startSkills];
  ch.sp = ch.level - 1;
  const dropped: string[] = [];
  for (const slot of EQUIP_SLOTS) {
    const id = ch.equip[slot];
    if (id && ITEMS[id].classes && !ITEMS[id].classes!.includes(classId)) {
      dropped.push(id);
      ch.equip[slot] = null;
    }
  }
  const t = totalStats(ch);
  ch.hp = t.hp;
  ch.mp = t.mp;
  return dropped;
}

/** Combination skills `id` can start right now, with the partner who joins in. */
export function combosFor(state: GameState, id: string): { skill: string; partner: string; rel: number }[] {
  return COMBOS.flatMap((c) => {
    const [a, b] = c.members.map(resolveId);
    const partner = a === id ? b : b === id ? a : null;
    if (!partner || !state.party.includes(partner) || !state.party.includes(id)) return [];
    const bond = Math.max(...[a, b].filter((m) => m !== 'hero').map((m) => state.rel[m] ?? 0));
    return bond >= c.rel ? [{ skill: c.skill, partner, rel: c.rel }] : [];
  });
}

export const skillsOf = (ch: CharacterState) => ch.skills.map((s) => SKILLS[s]).filter(Boolean);
export const charName = (state: GameState, id: string): string =>
  id === 'hero' ? state.hero.name : CAST.employees[id]?.preferredName || CAST.employees[id]?.realName || id;
