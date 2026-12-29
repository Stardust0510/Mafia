import { baseStats, newCharacter, totalStats } from '../characters/stats';
import { CLASSES } from '../data/classes/classes';
import { START } from '../data/story/start';
import { addItem } from '../inventory/inventory';
import type { ClassId, GameState, HeroProfile } from './types';

export const STATE_VERSION = 1;

export function newGame(hero: HeroProfile, classId: ClassId, kit: number, seed: number): GameState {
  const s: GameState = {
    version: STATE_VERSION,
    hero,
    chars: { hero: newCharacter('hero', classId) },
    party: ['hero'],
    inventory: {},
    gold: 80,
    flags: { heroClass: classId },
    quests: {},
    rep: { mainOffice: 5, agency: 0 },
    rel: {},
    kills: {},
    chapter: 0,
    season: 'autumn',
    map: START.map,
    x: START.x,
    y: START.y,
    dir: START.dir,
    visited: [START.map],
    blocks: {},
    seed,
    steps: 0,
    playMs: 0,
    ending: null,
  };
  const k = CLASSES[classId].kits[kit] ?? CLASSES[classId].kits[0];
  Object.assign(s.chars.hero.equip, k?.equip);
  for (const [id, n] of Object.entries(k?.items ?? {})) addItem(s, id, n);
  const t = totalStats(s.chars.hero);
  s.chars.hero.hp = t.hp;
  s.chars.hero.mp = t.mp;
  return s;
}

export { baseStats };
