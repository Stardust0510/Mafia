import type { Volumes } from '../game/audio/audio';

export const ACTIONS = ['up', 'down', 'left', 'right', 'confirm', 'cancel', 'run'] as const;
export type ActionId = (typeof ACTIONS)[number];

/** These always work, so a bad rebind can never lock anyone out. */
export const DEFAULT_KEYS: Record<ActionId, string[]> = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  confirm: ['Enter', 'Space', 'KeyE'],
  cancel: ['Escape', 'Backspace'],
  run: ['ShiftLeft', 'ShiftRight'],
};
export const ACTION_LABEL: Record<ActionId, string> = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  confirm: 'Confirm / Interact',
  cancel: 'Cancel / Menu',
  run: 'Run',
};

export interface Settings extends Volumes {
  /** Characters per second; 0 shows text at once. */
  textSpeed: number;
  battleSpeed: number;
  alwaysRun: boolean;
  /** Turns off screen shake and flashes. */
  calmEffects: boolean;
  /** One extra key per action, on top of the defaults. */
  extraKeys: Partial<Record<ActionId, string>>;
}

export const DEFAULTS: Settings = {
  master: 0.8,
  music: 0.6,
  sfx: 0.8,
  mute: false,
  textSpeed: 60,
  battleSpeed: 1,
  alwaysRun: false,
  calmEffects: false,
  extraKeys: {},
};
const KEY = 'office-legends:settings';

export function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    const out = { ...DEFAULTS };
    // Only accept values of the expected type, so a damaged file cannot break the game.
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[])
      if (typeof raw[k] === typeof DEFAULTS[k] && raw[k] !== null) Object.assign(out, { [k]: raw[k] });
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (calm && raw.calmEffects === undefined) out.calmEffects = true;
    return out;
  } catch {
    return { ...DEFAULTS };
  }
}

export function storeSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Private browsing: settings simply last for this visit.
  }
}

export const keyLabel = (code: string): string =>
  ({
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Escape: 'Esc',
    ShiftLeft: 'Shift',
    ShiftRight: 'R Shift',
  })[code] ?? code.replace(/^(Key|Digit)/, '');
