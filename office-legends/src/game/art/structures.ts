import type { Season } from '../core/types';
import { CLOTH, GOLD, HAIR, SNOW, STEEL, STONE, WOOD, type Ramp } from './palette';
import { hash, Sculpt } from './sculpt';
import { T } from './tiles';

const GLASS: Ramp = ['#17375c', '#24568a', '#3a7fb5', '#6bb3d8', '#bfe8f4'];
const CREAM: Ramp = ['#9a8468', '#bda685', '#d9c5a2', '#ebdcbf', '#f9f0dc'];
const BRICK: Ramp = ['#5a2a26', '#7d3c32', '#a05544', '#bd735b', '#d99a7c'];

function windows(
  s: Sculpt,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { cw: number; ch: number; gx: number; gy: number; lit?: number; ramp?: Ramp; k?: number },
) {
  const r = o.ramp ?? GLASS;
  for (let j = 0; y + j * (o.ch + o.gy) + o.ch <= y + h; j++) {
    for (let i = 0; x + i * (o.cw + o.gx) + o.cw <= x + w; i++) {
      const [a, b] = [x + i * (o.cw + o.gx), y + j * (o.ch + o.gy)];
      const lit = hash(i, j, o.k ?? 1) < (o.lit ?? 0.2);
      s.rect(a, b, o.cw, o.ch, lit ? '#ffd98a' : r[1]).rect(a, b, o.cw, 1, lit ? '#fff0bd' : r[3]);
      if (!lit && o.cw > 3) s.dot(a + 1, b + 2, r[4]).dot(a + 2, b + 1, r[4]);
    }
  }
}
function door(s: Sculpt, cx: number, bottom: number, w: number, h: number, frame: string) {
  s.rect(cx - w / 2 - 2, bottom - h - 2, w + 4, h + 2, frame).rect(cx - w / 2, bottom - h, w, h, GLASS[0]);
  s.rect(cx - w / 2, bottom - h, w, h - 3, GLASS[1])
    .rect(cx - 1, bottom - h, 2, h, frame)
    .rect(cx - w / 2 + 2, bottom - h + 2, 2, h - 8, GLASS[3])
    .rect(cx + 3, bottom - h + 2, 2, h - 8, GLASS[3]);
}
/** 3x5 capitals for signs. */
const FONT: Record<string, string> = {
  A: '757555',
  B: '656566',
  C: '744447',
  D: '655556',
  E: '746447',
  F: '746444',
  G: '745557',
  H: '557555',
  I: '722227',
  K: '556655',
  L: '444447',
  M: '577555',
  N: '577755',
  O: '755557',
  P: '757444',
  R: '757655',
  S: '744717',
  T: '722222',
  U: '555557',
  V: '555552',
  W: '555775',
  Y: '555222',
  É: '746447',
  '·': '000200',
};
function sign(s: Sculpt, text: string, cx: number, y: number, bg: string, fg: string) {
  const w = text.length * 4 + 3;
  const x0 = Math.round(cx - w / 2);
  s.rect(x0 - 1, y - 1, w + 2, 11, '#17121f').rect(x0, y, w, 9, bg);
  [...text].forEach((ch, i) => {
    const g = FONT[ch];
    if (g)
      [...g].forEach((d, row) => {
        for (let b = 0; b < 3; b++)
          if ((parseInt(d, 8) >> (2 - b)) & 1) s.dot(x0 + 2 + i * 4 + b, y + 2 + (row > 4 ? 5 : row), fg);
      });
  });
}

type Painter = (s: Sculpt, W: number, H: number, season: Season) => void;
const ART: Record<string, { extra?: number; paint: Painter }> = {
  mainOffice: {
    extra: 40,
    paint(s, W, H) {
      s.box(4, 14, W - 8, H - 14, CREAM, 2)
        .box(0, 8, W, 8, STONE, 3)
        .box(W / 2 - 30, 0, 60, 10, STONE, 3);
      for (let i = 0; i < 6; i++) s.box(8 + i * ((W - 22) / 5), 18, 5, H - 48, CREAM, 3);
      for (let i = 0; i < 5; i++)
        windows(s, 16 + i * ((W - 22) / 5), 24, (W - 22) / 5 - 9, H - 78, {
          cw: 7,
          ch: 11,
          gx: 2,
          gy: 6,
          lit: 0.28,
          k: i,
        });
      s.box(0, H - 46, W, 6, STONE, 3).box(6, H - 38, W - 12, 38, STONE, 2);
      windows(s, 12, H - 32, 46, 22, { cw: 13, ch: 20, gx: 3, gy: 9, lit: 0.7 });
      windows(s, W - 58, H - 32, 46, 22, { cw: 13, ch: 20, gx: 3, gy: 9, lit: 0.7, k: 4 });
      s.poly(
        [
          [W / 2 - 32, H - 36],
          [W / 2 + 32, H - 36],
          [W / 2 + 26, H - 28],
          [W / 2 - 26, H - 28],
        ],
        CLOTH[0],
        0.8,
        0.5,
      );
      door(s, W / 2, H, 28, 25, GOLD[2]);
      sign(s, 'MAIN OFFICE', W / 2, H - 47, CLOTH[0][1], GOLD[4]);
      // Emblem: a pen
      s.ball(W / 2, 5, 4, 4, GOLD).line(W / 2 - 1, 7, W / 2 + 2, 2, '#17121f');
    },
  },
  agency: {
    extra: 44,
    paint(s, W, H) {
      s.poly(
        [
          [14, 6],
          [W - 26, 0],
          [W - 10, 12],
          [W - 10, H],
          [14, H],
        ],
        GLASS,
        0.75,
        0.35,
      );
      for (let y = 14; y < H - 38; y += 9) s.rect(14, y, W - 24, 1, GLASS[1]).rect(14, y + 1, W - 24, 1, GLASS[4]);
      for (let x = 14; x < W - 10; x += 11) s.rect(x, 8, 1, H - 44, GLASS[0]);
      for (let i = 0; i < 16; i++)
        s.rect(15 + Math.floor(hash(i, 1) * 12) * 11, 16 + Math.floor(hash(i, 2) * 15) * 9, 10, 7, '#ffe3a0');
      for (let i = 0; i < 40; i++) s.dot(34 + i, 90 - i * 1.6, '#ffffff').dot(38 + i, 90 - i * 1.6, GLASS[4]);
      s.box(0, H - 40, W, 6, STEEL, 3).box(4, H - 34, W - 8, 34, CLOTH[7], 1);
      windows(s, 10, H - 29, 46, 22, { cw: 20, ch: 20, gx: 4, gy: 9, lit: 0.8 });
      windows(s, W - 56, H - 29, 46, 22, { cw: 20, ch: 20, gx: 4, gy: 9, lit: 0.8, k: 7 });
      door(s, W / 2, H, 28, 25, STEEL[4]);
      sign(s, 'CREDIT RATING AGENCY', W / 2, H - 42, CLOTH[7][1], '#ffffff');
      // Emblem: scales
      const [x, y] = [W / 2, 24];
      s.ball(x, y, 11, 11, CLOTH[7])
        .rect(x - 1, y - 7, 2, 13, '#fff')
        .rect(x - 7, y - 5, 14, 1, '#fff')
        .rect(x - 9, y + 1, 5, 2, '#fff')
        .rect(x + 4, y + 1, 5, 2, '#fff')
        .rect(x - 4, y + 6, 8, 1, '#fff');
    },
  },
  blueSky: {
    extra: 96,
    paint(s, W, H) {
      // Sail-shaped tower
      for (let y = 0; y < H - 26; y++) {
        const t = y / (H - 26);
        const left = 8 + (1 - t) ** 2.2 * (W - 42);
        const right = W - 12 - Math.sin((1 - t) * 1.4) * 9;
        for (let x = Math.floor(left); x < right; x++) {
          const u = (x - left) / (right - left);
          const band = y % 8 === 0 ? 1 : 0;
          s.dot(x, y, band ? GLASS[1] : u < 0.12 ? '#e9fbff' : u < 0.4 ? GLASS[3] : u < 0.75 ? GLASS[2] : GLASS[1]);
          if (!band && (x | 0) % 9 === 0) s.dot(x, y, GLASS[1]);
        }
      }
      s.box(0, H - 28, W, 28, STEEL, 2);
      windows(s, 5, H - 23, W - 10, 20, { cw: 14, ch: 18, gx: 3, gy: 9, lit: 0.5 });
      sign(s, 'BLUE SKY', W / 2, H - 38, '#0f2c4c', '#dff6ff');
    },
  },
  palace: {
    extra: 26,
    paint(s, W, H) {
      s.box(0, 18, W, H - 18, CREAM, 3).box(0, 14, W, 6, CLOTH[5], 3);
      windows(s, 6, 28, 78, H - 46, { cw: 7, ch: 12, gx: 5, gy: 7, lit: 0.3 });
      windows(s, W - 84, 28, 78, H - 46, { cw: 7, ch: 12, gx: 5, gy: 7, lit: 0.3, k: 3 });
      // Glazed central colonnade
      s.box(W / 2 - 46, 6, 92, H - 6, CLOTH[5], 3).rect(W / 2 - 40, 22, 80, H - 40, GLASS[1]);
      for (let i = 0; i < 9; i++) s.limb(W / 2 - 40 + i * 10, 24, W / 2 - 40 + i * 10, H - 14, 2.6, 2.6, CREAM, 0.1);
      s.ball(W / 2, 14, 24, 13, STEEL, { clip: (_, y) => y < 15 }).box(W / 2 - 30, 12, 60, 5, GOLD, 2);
      // Seated founder figure
      s.box(W / 2 - 11, H - 32, 22, 18, STONE, 2)
        .ball(W / 2, H - 36, 7, 7, HAIR[5])
        .ball(W / 2, H - 45, 4, 4.4, HAIR[5]);
      for (let j = 0; j < 4; j++)
        s.rect(W / 2 - 52 - j * 4, H - 12 + j * 3, 104 + j * 8, 3, j % 2 ? CREAM[2] : CREAM[4]);
      s.limb(W / 2, 2, W / 2, -12, 1, 1, STEEL)
        .rect(W / 2 + 1, 0, 11, 6, CLOTH[2][2])
        .rect(W / 2 + 4, 0, 4, 6, CLOTH[6][3]);
    },
  },
  statue: {
    extra: 18,
    paint(s, W, H) {
      s.box(1, H - 20, W - 2, 20, STONE, 2)
        .box(-1, H - 5, W + 2, 5, STONE, 3)
        .rect(6, H - 15, W - 12, 7, GOLD[1]);
      const B = CLOTH[1];
      s.limb(9, H - 30, 20, H - 31, 5, 5, B)
        .limb(8, H - 28, 6, H - 20, 1.6, 1.2, B)
        .limb(12, H - 27, 12, H - 20, 1.6, 1.2, B)
        .limb(21, H - 28, 25, H - 22, 1.6, 1.2, B)
        .limb(20, H - 27, 19, H - 20, 1.6, 1.2, B);
      s.limb(22, H - 33, 26, H - 41, 3, 2, B)
        .limb(26, H - 41, 30, H - 38, 2.2, 1.4, B)
        .limb(5, H - 31, 2, H - 25, 1.6, 0.8, B);
      s.limb(15, H - 36, 15, H - 42, 3.2, 3, B, 0.1)
        .ball(15, H - 46, 2.8, 3, B, { bias: 0.1 })
        .limb(17, H - 42, 24, H - 48, 1.6, 1.2, B, 0.1);
    },
  },
  apartment: {
    extra: 14,
    paint(s, W, H) {
      s.box(0, 4, W, H - 4, BRICK, 2).box(-1, 0, W + 2, 6, STONE, 2);
      windows(s, 8, 14, W - 14, H - 40, { cw: 10, ch: 10, gx: 7, gy: 8, lit: 0.35 });
      for (let i = 0; i < 4; i++) s.box(24 + i * 34, 26 + (i % 2) * 18, 14, 6, CLOTH[5], 2);
      s.rect(W / 2 - 8, H - 22, 16, 22, WOOD[1])
        .rect(W / 2 - 6, H - 20, 12, 20, WOOD[2])
        .box(W / 2 - 12, H - 26, 24, 4, STONE, 3);
    },
  },
  apartment2: {
    extra: 22,
    paint(s, W, H) {
      s.box(0, 4, W, H - 4, CLOTH[5], 1).box(0, 0, W, 5, STONE, 2);
      for (let i = 0; i < Math.floor(W / 44); i++) {
        const x = 6 + i * 44;
        s.box(x, 8, 34, H - 14, i % 2 ? CLOTH[1] : CREAM, 2);
        windows(s, x + 4, 14, 28, H - 36, { cw: 11, ch: 9, gx: 4, gy: 7, lit: 0.35, k: i });
        s.rect(x + 11, H - 18, 12, 18, WOOD[1]).rect(x + 13, H - 16, 8, 16, WOOD[3]);
      }
    },
  },
  store: {
    extra: 22,
    paint(s, W, H) {
      s.box(0, 6, W, H - 6, CREAM, 2).box(-1, 2, W + 2, 6, STONE, 3);
      windows(s, 8, 16, W - 14, H - 58, { cw: 12, ch: 14, gx: 6, gy: 6, lit: 0.55 });
      for (let i = 0; i < W; i += 10)
        s.poly(
          [
            [i, H - 36],
            [i + 10, H - 36],
            [i + 9, H - 26],
            [i + 1, H - 26],
          ],
          (i / 10) % 2 ? CLOTH[2] : CLOTH[5],
          0.8,
          0.6,
        );
      windows(s, 6, H - 24, 54, 22, { cw: 24, ch: 20, gx: 4, gy: 9, lit: 1 });
      windows(s, W - 60, H - 24, 54, 22, { cw: 24, ch: 20, gx: 4, gy: 9, lit: 1 });
      door(s, W / 2, H, 24, 22, WOOD[1]);
      sign(s, 'DEPARTMENT STORE', W / 2, H - 48, CLOTH[2][1], '#fff3d0');
    },
  },
  cafe: {
    extra: 10,
    paint(s, W, H) {
      s.box(0, 6, W, H - 6, WOOD, 3).poly(
        [
          [-1, 14],
          [W + 1, 14],
          [W - 6, 0],
          [6, 0],
        ],
        CLOTH[1],
        0.7,
        0.4,
      );
      windows(s, 5, 26, W - 8, 13, { cw: 11, ch: 12, gx: 4, gy: 9, lit: 1 });
      for (let i = 0; i < W; i += 8)
        s.poly(
          [
            [i, H - 32],
            [i + 8, H - 32],
            [i + 7, H - 25],
            [i + 1, H - 25],
          ],
          (i / 8) % 2 ? CLOTH[1] : CLOTH[5],
          0.8,
          0.6,
        );
      s.rect(3, H - 22, 15, 16, '#ffd98a')
        .rect(W - 18, H - 22, 15, 16, '#ffd98a')
        .rect(3, H - 22, 15, 1, WOOD[0])
        .rect(W - 18, H - 22, 15, 1, WOOD[0]);
      s.rect(W / 2 - 9, H - 22, 18, 22, WOOD[1])
        .rect(W / 2 - 7, H - 20, 14, 20, CLOTH[1][2])
        .rect(W / 2 - 5, H - 18, 10, 8, '#ffe9b0');
      sign(s, 'CAFÉ', W / 2, 15, CLOTH[1][0], GOLD[4]);
    },
  },
  theatre: {
    extra: 18,
    paint(s, W, H) {
      s.box(0, 24, W, H - 24, CLOTH[5], 2).poly(
        [
          [-1, 26],
          [W / 2, 2],
          [W + 1, 26],
        ],
        CLOTH[2],
        0.8,
        0.3,
      );
      s.ball(W / 2, 18, 5, 5, GOLD);
      for (let i = 0; i < 9; i++)
        s.limb(10 + i * ((W - 20) / 8), 34, 10 + i * ((W - 20) / 8), H - 10, 3.4, 3.4, CREAM, 0.1).box(
          5 + i * ((W - 20) / 8),
          28,
          10,
          5,
          CREAM,
          3,
        );
      s.rect(W / 2 - 12, H - 36, 24, 32, CLOTH[2][1]).rect(W / 2 - 1, H - 36, 2, 32, GOLD[2]);
      for (let j = 0; j < 3; j++) s.rect(0, H - 9 + j * 3, W, 3, CREAM[4 - j]);
    },
  },
  hotel: {
    extra: 80,
    paint(s, W, H) {
      s.box(6, 6, W - 12, H - 6, CREAM, 3)
        .box(W / 2 - 14, 0, 28, H, GLASS, 2)
        .box(2, 2, W - 4, 5, GOLD, 2);
      windows(s, 11, 14, 36, H - 50, { cw: 9, ch: 7, gx: 3, gy: 5, lit: 0.4 });
      windows(s, W - 47, 14, 36, H - 50, { cw: 9, ch: 7, gx: 3, gy: 5, lit: 0.4, k: 9 });
      for (let y = 8; y < H - 34; y += 6) s.rect(W / 2 - 13, y, 26, 1, GLASS[4]);
      s.box(0, H - 32, W, 32, STONE, 2).box(W / 2 - 26, H - 30, 52, 5, GOLD, 3);
      door(s, W / 2, H, 28, 22, GOLD[2]);
      windows(s, 5, H - 24, 34, 18, { cw: 14, ch: 17, gx: 3, gy: 9, lit: 1 });
      windows(s, W - 38, H - 24, 34, 18, { cw: 14, ch: 17, gx: 3, gy: 9, lit: 1 });
    },
  },
  ger: {
    extra: 6,
    paint(s, W, H, season) {
      s.poly(
        [
          [3, H - 22],
          [W - 3, H - 22],
          [W - 1, H - 2],
          [1, H - 2],
        ],
        CLOTH[5],
        0.95,
        0.45,
      );
      s.poly(
        [
          [0, H - 21],
          [W / 2 - 6, 8],
          [W / 2 + 6, 8],
          [W, H - 21],
        ],
        season === 'winter' ? SNOW : CLOTH[5],
        1,
        0.5,
      );
      s.rect(2, H - 20, W - 4, 2, CLOTH[2][2])
        .rect(1, H - 9, W - 2, 1, WOOD[2])
        .ball(W / 2, 9, 6, 2.6, WOOD)
        .limb(W / 2 + 3, 9, W / 2 + 3, 1, 1.4, 1.4, HAIR[5]);
      s.line(6, H - 21, W / 2 - 3, 11, WOOD[3]).line(W - 7, H - 21, W / 2 + 3, 11, WOOD[2]);
      s.rect(W / 2 - 7, H - 21, 14, 20, WOOD[1])
        .rect(W / 2 - 5, H - 19, 10, 18, '#d9702c')
        .rect(W / 2 - 4, H - 17, 3, 6, CLOTH[6][3])
        .rect(W / 2 + 1, H - 17, 3, 6, CLOTH[6][3])
        .rect(W / 2 - 4, H - 9, 8, 5, GOLD[3]);
    },
  },
  house: {
    paint(s, W, H, season) {
      s.box(3, 18, W - 6, H - 18, CREAM, 2).poly(
        [
          [0, 20],
          [10, 2],
          [W - 10, 2],
          [W, 20],
        ],
        season === 'winter' ? SNOW : CLOTH[3],
        0.8,
        0.4,
      );
      s.rect(9, 27, 11, 10, '#ffd98a')
        .rect(W - 20, 27, 11, 10, GLASS[2])
        .rect(14, 27, 1, 10, WOOD[1])
        .rect(W - 15, 27, 1, 10, WOOD[1])
        .rect(W / 2 - 6, H - 20, 12, 20, WOOD[2])
        .box(W - 18, -2, 6, 9, BRICK, 2);
    },
  },
  wheel: {
    extra: 26,
    paint(s, W, H) {
      const [cx, cy, r] = [W / 2, 50, 41];
      s.poly(
        [
          [cx - 2, cy],
          [cx + 2, cy],
          [cx + 26, H],
          [cx + 19, H],
        ],
        STEEL,
        0.7,
        0.4,
      ).poly(
        [
          [cx - 2, cy],
          [cx + 2, cy],
          [cx - 19, H],
          [cx - 26, H],
        ],
        STEEL,
        0.9,
        0.6,
      );
      for (let a = 0; a < 360; a += 1) {
        const [c, n] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
        s.dot(cx + c * r, cy + n * r, STEEL[4])
          .dot(cx + c * (r - 1), cy + n * (r - 1), STEEL[2])
          .dot(cx + c * (r - 7), cy + n * (r - 7), STEEL[3]);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        s.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, STEEL[3]);
        const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r + 4];
        s.ball(x, y, 5, 5, CLOTH[[2, 4, 1, 7][i % 4]]).rect(x - 3, y - 2, 6, 3, i === 9 ? '#fff0a0' : GLASS[3]);
      }
      s.ball(cx, cy, 5, 5, GOLD)
        .box(cx - 34, H - 10, 68, 10, CLOTH[2], 2)
        .box(cx - 10, H - 18, 20, 18, CREAM, 3);
    },
  },
  memorial: {
    extra: 34,
    paint(s, W, H) {
      const cx = W / 2;
      // Painted ring held up on a tall pylon, open to the city
      for (const [y, rx, ry] of [[24, 66, 16]] as const) {
        s.ball(cx, y + 8, rx, ry, CREAM, { bias: -0.1 })
          .ball(cx, y, rx, ry, STONE, { bias: 0.1 })
          .ball(cx, y, rx - 7, ry - 4, CLOTH[0]);
        for (let x = -rx + 8; x < rx - 8; x += 1) {
          const e = Math.sqrt(1 - (x / rx) ** 2) * ry;
          if (e < 5) continue;
          s.rect(
            cx + x,
            y + e - 1,
            1,
            7,
            [CLOTH[2][2], GOLD[3], CLOTH[6][3], CLOTH[2][3], CLOTH[3][2]][Math.floor((x + 70) / 9) % 5],
          );
        }
      }
      for (const x of [-54, 54]) s.limb(cx + x, 34, cx + x * 0.94, H - 4, 4, 5, STONE);
      s.poly(
        [
          [cx - 60, H],
          [cx - 50, H - 9],
          [cx + 50, H - 9],
          [cx + 60, H],
        ],
        STONE,
        0.8,
        0.4,
      );
      s.poly(
        [
          [cx + 26, H - 8],
          [cx + 30, -8],
          [cx + 37, -8],
          [cx + 42, H - 8],
        ],
        STONE,
        0.95,
        0.4,
      ).ball(cx + 33, -2, 5, 5, CLOTH[2]);
    },
  },
};

/** Art may rise above its footprint; `oy` is how many pixels to shift it up. */
export function structureArt(
  kind: string,
  w: number,
  h: number,
  season: Season,
): { canvas: HTMLCanvasElement; oy: number } {
  const def = ART[kind] ?? ART.apartment;
  const extra = def.extra ?? 0;
  const pad = 12;
  const s = new Sculpt(w * T, h * T + extra + pad);
  const inner = new Sculpt(w * T, h * T + extra);
  def.paint(inner, w * T, h * T + extra, season);
  for (let y = 0; y < inner.h; y++)
    s.data.set(inner.data.subarray(y * inner.w * 4, (y + 1) * inner.w * 4), (y + pad) * s.w * 4);
  if (season === 'winter') {
    // Snow settles on every upward-facing edge.
    const seen = Array.from({ length: s.w }, () => false);
    for (let y = 1; y < s.h * 0.55; y++)
      for (let x = 0; x < s.w; x++) {
        if (s.filled(x, y) && !seen[x]) {
          seen[x] = true;
          for (let k = 0; k < 2 + (hash(x >> 1, 3) > 0.5 ? 1 : 0); k++) s.dot(x, y + k, k ? SNOW[3] : SNOW[4]);
        }
      }
  }
  s.outline();
  return { canvas: s.canvas(), oy: extra + pad };
}
