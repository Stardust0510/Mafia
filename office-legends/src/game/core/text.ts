import { persona } from '../characters/cast';
import type { GameState } from './types';

/** Fill {hero} and {storyRole} placeholders, so no real name is ever written into the story files. */
export const fill = (s: GameState, raw: string): string =>
  raw.replace(/\{(\w+)\}/g, (_, k: string) => (k === 'hero' ? s.hero.name : persona(`role:${k}`).name));
