import type { Ramp } from './palette';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
/** Light falls from the upper left on everything in the game. */
const LIGHT = [-0.48, -0.66, 0.58];

const hexRgb = (
  s: string,
  h = s.length === 4 ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : s,
): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cache = new Map<string, [number, number, number]>();
const rgb = (h: string) => cache.get(h) ?? (cache.set(h, hexRgb(h)), cache.get(h)!);

/**
 * A tiny pixel sculptor. Simple solids are lit, quantised to a five-colour ramp with ordered dithering,
 * and outlined, which gives procedural sprites a hand-shaded 16-bit look.
 */
export class Sculpt {
  readonly data: Uint8ClampedArray;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  dot(x: number, y: number, color: string, alpha = 255) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const [r, g, b] = rgb(color);
    this.data.set([r, g, b, alpha], (y * this.w + x) * 4);
    return this;
  }

  private tone(x: number, y: number, v: number, ramp: Ramp, dither = 0.9) {
    const t = Math.max(0, Math.min(4, Math.round(v * 4 + BAYER[(y & 3) * 4 + (x & 3)] * dither)));
    this.dot(x, y, ramp[t]);
  }

  private lit(nx: number, ny: number): number {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return 0.42 + 0.62 * (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) - (1 - nz) * 0.12;
  }

  ball(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ramp: Ramp,
    o: { bias?: number; clip?: (x: number, y: number) => boolean } = {},
  ) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1 && (!o.clip || o.clip(x, y)))
          this.tone(x, y, this.lit(nx, ny) + (o.bias ?? 0), ramp);
      }
    }
    return this;
  }

  /** Tapered cylinder with round ends. */
  limb(x1: number, y1: number, x2: number, y2: number, r1: number, r2: number, ramp: Ramp, bias = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = dx * dx + dy * dy || 1;
    const R = Math.max(r1, r2);
    for (let y = Math.floor(Math.min(y1, y2) - R); y <= Math.max(y1, y2) + R; y++) {
      for (let x = Math.floor(Math.min(x1, x2) - R); x <= Math.max(x1, x2) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len));
        const r = r1 + (r2 - r1) * t;
        const nx = (x - (x1 + dx * t)) / r;
        const ny = (y - (y1 + dy * t)) / r;
        if (nx * nx + ny * ny <= 1) this.tone(x, y, this.lit(nx, ny) + bias, ramp);
      }
    }
    return this;
  }

  /** Flat polygon shaded from `from` (left/top) to `to` (right/bottom). */
  poly(pts: [number, number][], ramp: Ramp, from = 0.75, to = 0.25, dir: 'x' | 'y' = 'x') {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[j];
          if (ay > y + 0.5 !== by > y + 0.5 && x + 0.5 < ((bx - ax) * (y + 0.5 - ay)) / (by - ay) + ax)
            inside = !inside;
        }
        if (!inside) continue;
        const t = dir === 'x' ? (x - x0) / Math.max(1, x1 - x0) : (y - y0) / Math.max(1, y1 - y0);
        this.tone(x, y, from + (to - from) * t, ramp);
      }
    }
    return this;
  }

  /** Bevelled block: light on the top and left edges, dark on the others. */
  box(x: number, y: number, w: number, h: number, ramp: Ramp, mid = 2) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const edge = j === 0 || i === 0 ? 1 : j === h - 1 || i === w - 1 ? -1 : 0;
        this.dot(x + i, y + j, ramp[Math.max(0, Math.min(4, mid + edge))]);
      }
    }
    return this;
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, color);
    return this;
  }

  line(x1: number, y1: number, x2: number, y2: number, color: string) {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) this.dot(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, color);
    return this;
  }

  filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[(y * this.w + x) * 4 + 3] > 0;

  /** Dark contour around the silhouette. */
  outline(color = '#17121f') {
    const add: [number, number][] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (
          !this.filled(x, y) &&
          (this.filled(x - 1, y) || this.filled(x + 1, y) || this.filled(x, y - 1) || this.filled(x, y + 1))
        )
          add.push([x, y]);
      }
    }
    for (const [x, y] of add) this.dot(x, y, color);
    return this;
  }

  /** Left half reflected onto the right. */
  mirror() {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w >> 1; x++) {
        const a = (y * this.w + x) * 4;
        this.data.copyWithin((y * this.w + (this.w - 1 - x)) * 4, a, a + 4);
      }
    }
    return this;
  }

  /** Uniform transparency, for ghosts. */
  fade(alpha: number) {
    for (let i = 3; i < this.data.length; i += 4) if (this.data[i]) this.data[i] = alpha;
    return this;
  }

  blit(ctx: CanvasRenderingContext2D, x = 0, y = 0, flip = false) {
    const c = this.canvas();
    ctx.save();
    ctx.translate(x + (flip ? this.w : 0), y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(c, 0, 0);
    ctx.restore();
  }

  canvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(this.w, this.h);
    img.data.set(this.data);
    ctx.putImageData(img, 0, 0);
    return c;
  }
}

/** Stable per-position noise in [0, 1). */
export function hash(x: number, y: number, k = 0): number {
  let h = Math.imul(x + 374761393 * (k + 1), 668265263) ^ Math.imul(y + 1274126177, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
