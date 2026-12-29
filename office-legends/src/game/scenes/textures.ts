import type Phaser from 'phaser';
import { walkSheet, WALK_H, WALK_W } from '../art/characters';
import { persona } from '../characters/cast';
import type { GameState, Look } from '../core/types';

/** Register a canvas once. */
export function tex(scene: Phaser.Scene, key: string, make: () => HTMLCanvasElement): string {
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, make());
  return key;
}

export const lookOf = (s: GameState, id: string): { look: Look; ghost?: boolean } =>
  id === 'hero' ? { look: s.hero.look } : persona(id);

/** Walking sheet with numbered frames: row (down, left, right, up) × 3 + column. */
export function walker(scene: Phaser.Scene, look: Look, ghost = false): string {
  const key = `walk:${JSON.stringify(look)}${ghost ? ':g' : ''}`;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.addCanvas(key, walkSheet(look, ghost))!;
    for (let i = 0; i < 12; i++) t.add(i, 0, (i % 3) * WALK_W, Math.floor(i / 3) * WALK_H, WALK_W, WALK_H);
  }
  return key;
}

/** Small painted helpers shared by scenes. */
export function dot(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void,
): string {
  return tex(scene, key, () => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d')!);
    return c;
  });
}

export const glow = (scene: Phaser.Scene, r: number) =>
  dot(scene, `glow${r}`, r * 2, r * 2, (c) => {
    // Stepped rings read as pixel art; a smooth gradient would not.
    for (let i = 8; i > 0; i--) {
      c.globalAlpha = 0.2;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(r, r, (r * i) / 8, 0, Math.PI * 2);
      c.fill();
    }
  });
