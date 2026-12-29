import type { FactionId, GameState } from '../core/types';

export const FACTIONS: Record<FactionId, { name: string; motto: string; stance: string }> = {
  mainOffice: {
    name: 'Main Office',
    motto: 'What is recorded, remains.',
    stance: 'Believes the Seals must be kept in safe custody until they are understood.',
  },
  agency: {
    name: 'Credit Rating Agency',
    motto: 'Measure first. Then say it plainly.',
    stance: 'Believes the danger must be measured openly, and the city warned.',
  },
};

export type Standing = 'Hostile' | 'Competitive' | 'Neutral' | 'Friendly' | 'Allied';

export const standing = (rep: number): Standing =>
  rep <= -40 ? 'Hostile' : rep < -5 ? 'Competitive' : rep < 20 ? 'Neutral' : rep < 55 ? 'Friendly' : 'Allied';

export function changeRep(s: GameState, f: FactionId, by: number): void {
  s.rep[f] = Math.max(-100, Math.min(100, s.rep[f] + by));
}
