import type { Season } from '../core/types';
import { CLOTH, GOLD, ICE, LARCH, LEAF, PAPER, RUIN, SNOW, STONE, WOOD, type Ramp } from './palette';
import { enemyArt } from './enemies';
import { hash, Sculpt } from './sculpt';
import { structureArt } from './structures';
import { treeArt } from './props';
import { GRASS } from './tiles';

export const VIEW_W = 384;
export const VIEW_H = 216;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Vertical gradient in a few flat colours, joined with ordered dithering like a 16-bit sky. */
export function sky(s: Sculpt, colors: string[], y0: number, y1: number) {
  for (let y = y0; y < y1; y++) {
    const v = ((y - y0) / (y1 - y0)) * (colors.length - 1);
    for (let x = 0; x < s.w; x++)
      s.dot(x, y, colors[Math.min(colors.length - 1, Math.floor(v + BAYER[(y % 4) * 4 + (x % 4)] / 16))]);
  }
}

/** A mountain range: `rough` jagged steps on top of slow waves, lit from the left. */
export function range(s: Sculpt, base: number, height: number, seed: number, ramp: Ramp, snowLine = 0, floor = VIEW_H) {
  const top = (x: number) =>
    base -
    height *
      (0.45 +
        0.3 * Math.sin(x * 0.021 + seed) +
        0.18 * Math.sin(x * 0.053 + seed * 2.3) +
        0.09 * Math.sin(x * 0.17 + seed * 5));
  for (let x = 0; x < s.w; x++) {
    const t = Math.round(top(x));
    const slope = top(x + 2) - top(x - 2);
    for (let y = t; y < floor; y++) {
      const shade = slope < 0 ? 3 : 1;
      const deep = y - t > height * 0.5 ? Math.max(0, shade - 1) : shade;
      const jag = hash(x >> 1, y >> 1, seed) * 5;
      s.dot(
        x,
        y,
        y - t + jag < snowLine * (slope < 0 ? 1.4 : 0.8) ? SNOW[slope < 0 ? 4 : 1] : ramp[y === t ? 4 : deep],
      );
    }
  }
}

function floorPlane(s: Sculpt, y0: number, ramp: Ramp, tile: 'slab' | 'plank' | 'none') {
  for (let y = y0; y < VIEW_H; y++) {
    const d = (y - y0) / (VIEW_H - y0);
    for (let x = 0; x < s.w; x++) s.dot(x, y, ramp[d + BAYER[(y % 4) * 4 + (x % 4)] / 40 < 0.28 ? 1 : 2]);
  }
  if (tile === 'none') return;
  const rows = [0, 5, 12, 22, 36, 55, 80, 112];
  rows.forEach((r) => s.rect(0, y0 + r, s.w, 1, ramp[r ? 1 : 0]));
  for (let i = -14; i <= 14; i++)
    s.line(VIEW_W / 2 + i * 22, y0, VIEW_W / 2 + i * (tile === 'plank' ? 52 : 66), VIEW_H, ramp[1]);
}

function paste(s: Sculpt, c: HTMLCanvasElement, x: number, y: number, shade = 1) {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  for (let j = 0; j < c.height; j++)
    for (let i = 0; i < c.width; i++) {
      const k = (j * c.width + i) * 4;
      const [px, py] = [Math.round(x + i), Math.round(y + j)];
      if (d[k + 3] && px >= 0 && py >= 0 && px < s.w && py < s.h)
        s.data.set([d[k] * shade, d[k + 1] * shade, d[k + 2] * shade, 255], (py * s.w + px) * 4);
    }
}

const PAINT: Record<string, (s: Sculpt, season: Season) => void> = {
  steppe(s, season) {
    const cold = season === 'winter';
    sky(s, cold ? ['#5f7fae', '#86a4c8', '#aec6da', '#d6e2e8'] : ['#3f6fa8', '#6d9cc4', '#a6c6cf', '#ecdcae'], 0, 80);
    range(s, 82, 46, 1, ['#3a4a72', '#4a5c88', '#5d719d', '#7288b0', '#9db0cc'], cold ? 16 : 5);
    range(
      s,
      88,
      26,
      4,
      cold
        ? ['#4c6288', '#64799c', '#8296b4', '#a5b7cd', '#dce7f0']
        : ['#3c3a2c', '#5a5030', '#82703a', '#a68c42', '#d0b252'],
      cold ? 9 : 0,
    );
    const g = GRASS[season];
    floorPlane(s, 84, [g[0], g[1], g[2], g[3], g[4]], 'none');
    for (let i = 0; i < 260; i++) {
      const y = 88 + hash(i, 1) ** 1.3 * 126;
      const x = hash(i, 2) * VIEW_W;
      s.rect(x, y, 1 + (y - 84) / 30, 1, g[hash(i, 3) > 0.5 ? 3 : 1]);
    }
    for (const x of [-6, 14, 40, 330, 352, 372])
      paste(s, treeArt(Math.floor(hash(x, 9) * 3), season), x - 8, 40 + Math.floor(hash(x, 4) * 8), 0.8);
  },
  office(s) {
    s.rect(0, 0, VIEW_W, 90, '#3b4a68');
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 64;
      s.box(x, 8, 48, 60, CLOTH[5], 2).rect(x + 3, 11, 42, 54, '#1c2c52');
      for (let k = 0; k < 16; k++)
        s.box(
          x + 5 + (k % 4) * 10,
          24 + Math.floor(k / 4) * 10 + Math.floor(hash(i, k % 4) * 8),
          8,
          40,
          ['#101a36', '#18264a', '#1e2f58', '#273b6a', '#33497c'],
          2,
        );
      for (let k = 0; k < 18; k++) s.dot(x + 6 + hash(i, k, 1) * 36, 30 + hash(i, k, 2) * 32, '#ffd98a');
      s.rect(x + 23, 11, 2, 54, CLOTH[5][2]).rect(x + 3, 36, 42, 1, CLOTH[5][2]);
    }
    s.rect(0, 74, VIEW_W, 14, WOOD[2]).rect(0, 74, VIEW_W, 1, WOOD[4]).rect(0, 87, VIEW_W, 1, WOOD[0]);
    floorPlane(s, 88, ['#2a2f48', '#3a4160', '#4b5474', '#5e6888', '#7681a0'], 'slab');
  },
  archive(s) {
    s.rect(0, 0, VIEW_W, 90, '#120f1e');
    for (let i = 0; i < 9; i++) {
      const x = i * 44 - 4;
      s.box(x, 6, 38, 80, ['#120c12', '#21161a', '#322124', '#46302c', '#5a4036'], 2);
      for (let r = 0; r < 5; r++) {
        s.rect(x + 2, 9 + r * 15, 34, 12, '#0d0911');
        for (let b = 0; b < 10; b++) {
          const h = 7 + Math.floor(hash(i, r, b) * 5);
          const c = [CLOTH[0], CLOTH[2], CLOTH[3], CLOTH[7], PAPER, CLOTH[4]][Math.floor(hash(b, i, r + 9) * 6)];
          if (hash(i + 3, b, r) > 0.14)
            s.rect(x + 3 + b * 3, 21 + r * 15 - h, 3, h, c[0]).rect(x + 3 + b * 3, 21 + r * 15 - h, 1, h, c[1]);
        }
      }
    }
    floorPlane(s, 88, ['#15121f', '#241f33', '#332c46', '#443b5a', '#5a4f72'], 'slab');
    for (let i = 0; i < 26; i++)
      s.rect(hash(i, 5) * VIEW_W, 96 + hash(i, 6) * 110, 6, 3, PAPER[1]).rect(
        hash(i, 5) * VIEW_W + 1,
        97 + hash(i, 6) * 110,
        3,
        1,
        PAPER[0],
      );
  },
  ruin(s) {
    sky(s, ['#060818', '#0c1430', '#152350', '#22386e'], 0, 90);
    for (let i = 0; i < 70; i++) s.dot(hash(i, 1) * VIEW_W, hash(i, 2) * 66, hash(i, 3) > 0.7 ? '#e8fbff' : '#6a86c0');
    range(s, 88, 40, 7, ['#0c1430', '#121d42', '#1a2956', '#23366c', '#304a88']);
    for (let i = 0; i < 7; i++) {
      const x = 14 + i * 60;
      const broken = i % 3 === 1 ? 34 : 0;
      s.limb(x, 20 + broken, x, 84, 7, 8, RUIN).box(x - 11, 80, 22, 8, RUIN, 2);
      if (!broken) s.box(x - 12, 10, 24, 9, RUIN, 3);
      if (i % 2)
        s.rect(x - 3, 40, 6, 1, ICE[3])
          .rect(x - 3, 44, 4, 1, ICE[3])
          .rect(x - 3, 48, 6, 1, ICE[3]);
    }
    s.box(74, 8, 24, 5, RUIN, 3);
    floorPlane(s, 88, ['#131c3c', '#1e2b54', '#2b3b6c', '#3b4f86', '#5a72a6'], 'slab');
    for (let i = 0; i < 30; i++) s.rect(hash(i, 8) * VIEW_W, 94 + hash(i, 9) * 116, 3, 1, ICE[2]);
  },
  throne(s) {
    s.rect(0, 0, VIEW_W, 90, '#0a0a20');
    for (let i = 0; i < 9; i++) s.limb(i * 48, 0, i * 48, 88, 8, 9, RUIN, -0.2);
    // The open book over the scales, carved behind the throne
    s.ball(VIEW_W / 2, 44, 46, 44, RUIN, { bias: -0.15 }).ball(VIEW_W / 2, 44, 40, 38, [
      '#0a0a20',
      '#10123a',
      '#181c50',
      '#242a68',
      '#323a80',
    ]);
    s.poly(
      [
        [VIEW_W / 2, 26],
        [VIEW_W / 2 - 26, 20],
        [VIEW_W / 2 - 26, 46],
        [VIEW_W / 2, 52],
      ],
      GOLD,
      0.8,
      0.4,
    ).poly(
      [
        [VIEW_W / 2, 26],
        [VIEW_W / 2 + 26, 20],
        [VIEW_W / 2 + 26, 46],
        [VIEW_W / 2, 52],
      ],
      GOLD,
      0.5,
      0.2,
    );
    for (let i = 0; i < 5; i++)
      s.line(VIEW_W / 2 - 22, 26 + i * 4, VIEW_W / 2 - 5, 29 + i * 4, GOLD[0]).line(
        VIEW_W / 2 + 5,
        29 + i * 4,
        VIEW_W / 2 + 22,
        26 + i * 4,
        GOLD[0],
      );
    s.rect(VIEW_W / 2 - 30, 60, 60, 2, GOLD[2])
      .rect(VIEW_W / 2 - 1, 52, 2, 24, GOLD[2])
      .ball(VIEW_W / 2 - 28, 70, 9, 3, GOLD)
      .ball(VIEW_W / 2 + 28, 70, 9, 3, GOLD);
    floorPlane(s, 88, ['#141a3a', '#1e2650', '#2a3468', '#3a4680', '#5c6aa2'], 'slab');
    s.poly(
      [
        [VIEW_W / 2 - 26, 88],
        [VIEW_W / 2 + 26, 88],
        [VIEW_W / 2 + 76, VIEW_H],
        [VIEW_W / 2 - 76, VIEW_H],
      ],
      ['#2c0f22', '#441630', '#5e1f3c', '#7a2c48', '#9a4058'],
      0.35,
      0.65,
      'y',
    );
  },
};

export function battleBackdrop(kind: string, season: Season): HTMLCanvasElement {
  const s = new Sculpt(VIEW_W, VIEW_H);
  (PAINT[kind] ?? PAINT.steppe)(s, season);
  return s.canvas();
}

/** Title panorama: the city at blue hour under Bogd Khan, with something watching from the mountain. */
export function titleArt(): HTMLCanvasElement {
  const s = new Sculpt(VIEW_W, VIEW_H);
  sky(s, ['#0b1030', '#141b4a', '#2a2b66', '#4e3b7c', '#8a4f83', '#cf7280', '#f2a878'], 0, 150);
  for (let i = 0; i < 90; i++)
    s.dot(hash(i, 1) * VIEW_W, hash(i, 2) ** 1.6 * 95, hash(i, 3) > 0.75 ? '#ffffff' : '#8f9ad8');
  range(s, 142, 54, 2.2, ['#1c1c48', '#26265a', '#34306c', '#4a3f80', '#8a6090'], 12);
  range(s, 152, 30, 5.1, ['#141436', '#1b1b44', '#252452', '#332d62', '#54447a']);
  // The Sentinel's outline, half lost in the ridge
  const g = enemyArt('sentinel');
  const c = document.createElement('canvas');
  c.width = g.width;
  c.height = g.height;
  const x = c.getContext('2d')!;
  x.drawImage(g, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#2c2a60';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#a8ecff';
  paste(s, c, 244, 62);
  s.rect(244 + g.width * 0.45, 78, 2, 2, '#a8ecff').rect(244 + g.width * 0.57, 78, 2, 2, '#a8ecff');
  range(s, 164, 14, 8.4, ['#0f0f2a', '#141436', '#1b1a42', '#242250', '#3b3468']);
  // City skyline
  for (let i = 0; i < 46; i++) {
    const w = 8 + Math.floor(hash(i, 4) * 12);
    const h = 10 + Math.floor(hash(i, 5) * 30);
    const bx = i * 9 - 10;
    s.rect(bx, 172 - h, w, h + 44, '#0e1030').rect(bx, 172 - h, 1, h, '#2e2c62');
    for (let k = 0; k < 9; k++)
      if (hash(i, k, 6) > 0.5)
        s.rect(
          bx + 2 + (k % 3) * 4,
          176 - h + Math.floor(k / 3) * 7,
          2,
          2,
          hash(i, k, 7) > 0.3 ? '#ffd08a' : '#8fd6ff',
        );
  }
  const night = 0.62;
  const place = (kind: string, w: number, h: number, px: number, base: number, k = night) => {
    const a = structureArt(kind, w, h, 'winter');
    paste(s, a.canvas, px, base - a.canvas.height, k);
  };
  // Foreground rooftops only, so the mountain stays in view
  place('mainOffice', 10, 9, -22, 296, 0.8);
  place('agency', 10, 9, 262, 302, 0.75);
  s.rect(0, 202, VIEW_W, 14, '#141838');
  for (let i = 0; i < VIEW_W; i++) s.rect(i, 202 + Math.floor(hash(i >> 2, 3) * 2), 1, 1, '#6a7ab8');
  for (let i = 0; i < 12; i++) {
    const lx = 14 + i * 33;
    s.rect(lx, 190, 1, 16, '#0a0a20').ball(lx, 189, 2, 2, GOLD, { bias: 0.4 });
  }
  return s.canvas();
}

export const PARTICLE: Record<string, string> = {
  leaf: LARCH[3],
  petal: '#f2b7c4',
  snow: '#ffffff',
  grass: LEAF[4],
  dust: STONE[4],
};
