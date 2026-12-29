import { resolveId } from '../characters/cast';
import type { Cond, GameState } from './types';

export function test(s: GameState, c: Cond | undefined): boolean {
  if (!c) return true;
  if ('flag' in c) return c.is === undefined ? !!s.flags[c.flag] : s.flags[c.flag] === c.is;
  if ('item' in c) return (s.inventory[c.item] ?? 0) >= (c.n ?? 1);
  if ('kills' in c) return (s.kills[c.kills] ?? 0) >= c.n;
  if ('quest' in c) return (s.quests[c.quest]?.status ?? 'none') === c.status;
  if ('visited' in c) return s.visited.includes(c.visited);
  if ('rep' in c) return s.rep[c.rep] >= (c.min ?? -Infinity) && s.rep[c.rep] <= (c.max ?? Infinity);
  if ('rel' in c) return (s.rel[resolveId(c.rel)] ?? 0) >= c.min;
  if ('inParty' in c) return s.party.includes(resolveId(c.inParty));
  if ('recruited' in c) return !!s.chars[resolveId(c.recruited)];
  if ('chapter' in c) return s.chapter >= c.chapter;
  if ('level' in c) return s.chars.hero.level >= c.level;
  if ('season' in c) return s.season === c.season;
  if ('gold' in c) return s.gold >= c.gold;
  if ('all' in c) return c.all.every((x) => test(s, x));
  if ('any' in c) return c.any.some((x) => test(s, x));
  return !test(s, c.not);
}
