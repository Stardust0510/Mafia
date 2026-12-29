import type { StatusId } from './types';

export const STATUS_LABEL: Record<StatusId, string> = {
  poison: 'Poison',
  burn: 'Burn',
  freeze: 'Freeze',
  paralysis: 'Paralysis',
  silence: 'Silence',
  sleep: 'Sleep',
  confusion: 'Confusion',
  blind: 'Blind',
  stun: 'Stun',
  atkUp: 'Atk up',
  defUp: 'Def up',
  magUp: 'Mag up',
  spdUp: 'Speed up',
  regen: 'Regen',
  stealth: 'Stealth',
  atkDown: 'Atk down',
  defDown: 'Def down',
  spdDown: 'Slow',
};
