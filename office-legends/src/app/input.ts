import { useEffect, useRef } from 'react';
import { DEFAULT_KEYS, type ActionId, type Settings } from './settings';

type Handler = (a: ActionId, repeat: boolean) => void;
interface Layer {
  z: number;
  n: number;
  fn: Handler;
}

/** One place for keyboard, touch pad and gamepad. Only the topmost open window receives presses. */
class Input {
  private map = new Map<string, ActionId>();
  private layers: Layer[] = [];
  private count = 0;
  private held = new Map<string, ActionId>();
  /** While set, the next key goes here (used by the rebinding screen). */
  capture: ((code: string) => void) | null = null;
  /** Called on every press or click, to unlock audio. */
  onGesture: () => void = () => {};

  configure(s: Settings) {
    this.map.clear();
    for (const [a, code] of Object.entries(s.extraKeys)) if (code) this.map.set(code, a as ActionId);
    for (const [a, codes] of Object.entries(DEFAULT_KEYS)) codes.forEach((c) => this.map.set(c, a as ActionId));
  }

  attach() {
    window.addEventListener('keydown', (e) => {
      this.onGesture();
      if (this.capture) {
        e.preventDefault();
        const f = this.capture;
        this.capture = null;
        return f(e.code);
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const typing =
        (e.target as HTMLElement | null)?.tagName === 'INPUT' && (e.target as HTMLInputElement).type === 'text';
      if (typing && !['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.code)) return;
      const a = this.map.get(e.code);
      if (!a) return;
      e.preventDefault();
      if (!e.repeat) this.held.set(e.code, a);
      this.press(a, e.repeat);
    });
    window.addEventListener('keyup', (e) => void this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());
    window.addEventListener('pointerdown', () => this.onGesture());
  }

  press(a: ActionId, repeat = false) {
    if (a === 'run') return;
    const top = [...this.layers].sort((x, y) => y.z - x.z || y.n - x.n)[0];
    top?.fn(a, repeat);
  }

  hold(id: string, a: ActionId | null) {
    if (a) this.held.set(id, a);
    else this.held.delete(id);
  }

  /** Most recently pressed direction still held. */
  direction(): 'up' | 'down' | 'left' | 'right' | null {
    const v = [...this.held.values()]
      .reverse()
      .find((a) => a === 'up' || a === 'down' || a === 'left' || a === 'right');
    return (v as 'up' | undefined) ?? null;
  }
  isHeld = (a: ActionId) => [...this.held.values()].includes(a);

  add(z: number, fn: Handler): () => void {
    const l = { z, n: this.count++, fn };
    this.layers.push(l);
    return () => void (this.layers = this.layers.filter((x) => x !== l));
  }
}

export const input = new Input();

/** Receive presses while mounted and `active`. Higher `z` wins. */
export function useInput(z: number, active: boolean, fn: Handler) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => (active ? input.add(z, (a, r) => ref.current(a, r)) : undefined), [z, active]);
}
