import type { Season } from '../core/types';
import {
  CLOTH,
  EMBER,
  GOLD,
  HAIR,
  ICE,
  INK,
  LEAF,
  PAPER,
  RUIN,
  SNOW,
  STEEL,
  STONE,
  VOID,
  WOOD,
  type Ramp,
} from './palette';
import { ENEMY_ART } from './enemies';
import { hash, Sculpt } from './sculpt';
import { LEAVES, T } from './tiles';

/** `h` is sprite height in pixels; anything above the footprint overlaps the tile behind. */
interface PropArt {
  h: number;
  /** Lies on the floor, under people. */
  flat?: boolean;
  /** Hangs on the wall instead of standing on the floor. */
  frames?: number;
  outline?: boolean;
  paint: (s: Sculpt, w: number, h: number, frame: number, season: Season) => void;
}

const SOIL: Ramp = ['#2a1a16', '#40281f', '#5a3a2a', '#75503a', '#946b4c'];
const pot = (s: Sculpt, x: number, y: number) =>
  s.poly(
    [
      [x, y],
      [x + 9, y],
      [x + 8, y + 7],
      [x + 1, y + 7],
    ],
    CLOTH[5],
    0.9,
    0.4,
  );
const papers = (s: Sculpt, x: number, y: number) => s.rect(x, y, 5, 4, PAPER[3]).rect(x + 1, y + 1, 3, 1, PAPER[0]);
const monitor = (s: Sculpt, x: number, y: number, screen = '#7fd0ee') =>
  s
    .rect(x, y, 11, 8, HAIR[0][1])
    .rect(x + 1, y + 1, 9, 6, screen)
    .rect(x + 2, y + 2, 5, 1, '#ffffff')
    .rect(x + 2, y + 4, 7, 1, '#dff6ff')
    .rect(x + 4, y + 8, 3, 2, HAIR[5][2]);
const slab = (s: Sculpt, w: number, h: number, top: number, wood: Ramp) => {
  s.box(0, top, w, 7, wood, 3)
    .rect(0, top + 7, w, h - top - 7, wood[1])
    .rect(1, top + 7, w - 2, 1, wood[0]);
};
const flame = (s: Sculpt, x: number, y: number, f: number) => {
  const l = f % 2 ? -1 : 1;
  s.poly(
    [
      [x - 5, y],
      [x + 5, y],
      [x + 3, y - 6],
      [x + l * 2, y - 12 - f],
      [x - 2, y - 7],
    ],
    EMBER,
    0.95,
    0.5,
  );
  s.poly(
    [
      [x - 2, y],
      [x + 3, y],
      [x + l, y - 7],
    ],
    EMBER,
    1,
    0.95,
  );
};
const rune = (paint: (s: Sculpt) => void): PropArt => ({
  h: 26,
  paint(s) {
    s.poly(
      [
        [2, 26],
        [1, 6],
        [5, 1],
        [11, 0],
        [15, 6],
        [14, 26],
      ],
      RUIN,
      0.8,
      0.35,
    );
    paint(s);
  },
});
const GLOW = '#8ff0ff';

export const PROP_ART: Record<string, PropArt> = {
  desk: {
    h: 26,
    paint(s, w, h) {
      slab(s, w, h, 11, WOOD);
      s.rect(2, 19, 9, 6, WOOD[2]).rect(5, 21, 3, 1, GOLD[3]);
      monitor(s, 14, 1);
      papers(s, 3, 12);
      s.rect(14, 13, 10, 3, HAIR[5][3]).ball(28, 12, 1.8, 2, CLOTH[2]);
    },
  },
  deskGlass: {
    h: 26,
    paint(s, w, h) {
      s.box(0, 12, w, 6, CLOTH[5], 3)
        .rect(1, 18, 2, h - 18, STEEL[2])
        .rect(w - 3, 18, 2, h - 18, STEEL[2])
        .rect(3, 18, w - 6, 4, CLOTH[7][1]);
      monitor(s, 3, 2, '#b9a0ff');
      monitor(s, 16, 2, '#7fe0c8');
      s.rect(6, 14, 16, 2, HAIR[5][2]);
    },
  },
  execDesk: {
    h: 28,
    paint(s, w, h) {
      slab(s, w, h, 11, ['#24100e', '#421c17', '#662e22', '#8a4630', '#b0664a']);
      s.box(6, 20, 14, 7, WOOD, 1)
        .box(w - 20, 20, 14, 7, WOOD, 1)
        .rect(0, 17, w, 1, GOLD[3]);
      papers(s, 8, 12);
      papers(s, 15, 12);
      s.rect(w - 24, 11, 12, 5, CLOTH[3][2])
        .limb(w - 8, 13, w - 6, 5, 0.9, 0.9, GOLD)
        .poly(
          [
            [w - 13, 6],
            [w - 1, 6],
            [w - 4, 1],
            [w - 10, 1],
          ],
          CLOTH[3],
          0.9,
          0.5,
        )
        .rect(w / 2 - 3, 12, 7, 2, GOLD[4]);
    },
  },
  meetingTable: {
    h: 40,
    paint(s, w, h) {
      const H = h;
      s.poly(
        [
          [3, 6],
          [w - 3, 6],
          [w, 11],
          [w, H - 9],
          [w - 3, H - 4],
          [3, H - 4],
          [0, H - 9],
          [0, 11],
        ],
        WOOD,
        0.9,
        0.55,
      ).rect(3, H - 5, w - 6, 4, WOOD[0]);
      for (let i = 8; i < w - 8; i += 15) {
        papers(s, i, 11);
        papers(s, i + 3, H - 14);
        s.ball(i + 9, 13, 1.6, 1.6, CLOTH[5]);
      }
    },
  },
  table: {
    h: 22,
    paint(s, w, h) {
      slab(s, w, h, 7, WOOD);
      s.ball(8, 9, 2.4, 2, CLOTH[5]).ball(20, 10, 3.4, 2, GOLD);
    },
  },
  tableRound: {
    h: 22,
    paint(s) {
      s.limb(8, 12, 8, 20, 1.6, 2.4, WOOD)
        .ball(8, 9, 7.6, 5, WOOD, { bias: 0.15 })
        .ball(6, 8, 2, 1.6, CLOTH[5])
        .ball(11, 9, 1.8, 1.4, CLOTH[5]);
    },
  },
  counter: {
    h: 24,
    paint(s, w, h) {
      slab(s, w, h, 7, WOOD);
      for (let i = 4; i < w - 8; i += 14) s.box(i, 16, 11, 6, WOOD, 2);
      monitor(s, w - 16, -2);
      papers(s, 6, 8);
      s.ball(24, 9, 2, 1.6, GOLD);
    },
  },
  counterKitchen: {
    h: 26,
    paint(s, w, h) {
      s.box(0, 9, w, 6, CLOTH[5], 3).rect(0, 15, w, h - 15, CLOTH[1][2]);
      for (let i = 1; i < w - 6; i += 12) s.box(i, 16, 11, 9, CLOTH[1], 2).dot(i + 9, 20, GOLD[4]);
      s.ball(8, 7, 4, 3.6, CLOTH[6])
        .rect(12, 5, 3, 1, CLOTH[6][3])
        .rect(7, 2, 3, 1, HAIR[0][2])
        .rect(20, 4, 4, 6, PAPER[2])
        .rect(26, 5, 4, 5, CLOTH[2][3]);
      if (w > 60)
        s.ball(44, 9, 7, 3, CLOTH[5])
          .ball(42, 7, 2.4, 2, PAPER)
          .ball(46, 7, 2.4, 2, PAPER)
          .ball(44, 5.5, 2.4, 2, PAPER)
          .rect(66, 2, 8, 8, STEEL[2])
          .rect(68, 4, 4, 2, '#ff8a5c');
    },
  },
  fridge: {
    h: 32,
    paint(s, w, h) {
      s.box(1, 0, w - 2, h, CLOTH[5], 3)
        .rect(1, 12, w - 2, 1, CLOTH[5][1])
        .rect(3, 4, 1, 6, STEEL[1])
        .rect(3, 15, 1, 7, STEEL[1])
        .rect(8, 4, 4, 4, GOLD[4])
        .rect(7, 16, 4, 3, CLOTH[2][4])
        .rect(9, 21, 4, 4, CLOTH[6][4]);
    },
  },
  stove: {
    h: 34,
    frames: 2,
    paint(s, _w, h, f) {
      s.box(1, 16, 14, h - 16, HAIR[0], 3)
        .rect(4, 22, 8, 6, EMBER[f ? 2 : 3])
        .rect(5, 24, 6, 3, EMBER[4])
        .limb(11, 15, 11, 0, 1.6, 1.6, HAIR[5])
        .ball(6, 13, 4, 3.4, STEEL)
        .rect(5, 8, 3, 2, HAIR[0][2]);
    },
  },
  noticeboard: {
    h: 16,
    paint(s) {
      s.box(1, 1, 14, 11, WOOD, 2).rect(2, 2, 12, 9, '#c9a26b');
      papers(s, 3, 3);
      papers(s, 9, 5);
      s.rect(4, 8, 4, 3, CLOTH[4][4]);
    },
  },
  photo: {
    h: 16,
    paint(s) {
      s.box(1, 1, 14, 11, GOLD, 2).rect(2, 2, 12, 9, '#9fc6d8').rect(2, 8, 12, 3, LEAF[3]);
      for (const x of [3, 5, 10, 12]) s.rect(x, 5, 1, 1, '#e9b486').rect(x, 6, 1, 3, CLOTH[x % 4][2]);
    },
  },
  screenWall: {
    h: 16,
    paint(s, w) {
      s.rect(0, 0, w, 14, HAIR[0][1]).rect(1, 1, w - 2, 12, '#10243a');
      let y = 3;
      for (let x = 2; x < w - 2; x++) {
        y = Math.min(12, 2 + (x / w) * 9 + Math.sin(x * 0.7) * 1.4);
        s.dot(x, y, '#ff7b6b').dot(x, y + 1, '#8a2f3a');
      }
      for (let x = 6; x < w; x += 9) s.rect(x, 1, 1, 12, '#1c3a58');
    },
  },
  mural: {
    h: 16,
    paint(s, w) {
      s.rect(1, 0, w - 2, 14, RUIN[1]);
      s.ball(7, 9, 2, 3, CLOTH[4])
        .ball(7, 4, 1.6, 1.8, CLOTH[5])
        .ball(12, 6, 2, 2, GOLD, { bias: 0.4 })
        .ball(24, 4, 3, 3, GOLD, { bias: 0.4 })
        .ball(24, 11, 4, 2, CLOTH[4])
        .rect(16, 0, 1, 14, RUIN[3]);
    },
  },
  noteWall: {
    h: 16,
    paint(s) {
      s.box(2, 1, 12, 12, PAPER, 2);
      for (let i = 0; i < 4; i++) s.rect(4, 3 + i * 2, 8 - (i % 2) * 3, 1, PAPER[0]);
    },
  },
  printer: {
    h: 26,
    frames: 2,
    paint(s, _w, h, f) {
      s.box(1, 9, 14, h - 9, CLOTH[5], 2)
        .box(0, 6, 16, 6, CLOTH[5], 3)
        .rect(3, 14, 10, 2, INK)
        .rect(4, 15, 8, 5, PAPER[4])
        .rect(11, 8, 2, 2, f ? '#ff4e4e' : '#8a1f2a')
        .rect(3, 21, 10, 1, CLOTH[5][0])
        .rect(4, 8, 2, 2, INK)
        .rect(8, 8, 2, 2, INK);
    },
  },
  printerTidy: {
    h: 26,
    paint(s, _w, h) {
      s.box(1, 9, 14, h - 9, CLOTH[5], 2)
        .box(0, 6, 16, 6, CLOTH[5], 3)
        .rect(3, 14, 10, 2, INK)
        .rect(4, 15, 8, 5, PAPER[4])
        .rect(11, 8, 2, 2, '#7dff8a')
        .rect(3, 21, 10, 1, CLOTH[5][0])
        .ball(4, 5, 2, 2, CLOTH[2]);
    },
  },
  plant: {
    h: 28,
    paint(s) {
      pot(s, 3, 20);
      for (const [x, y] of [
        [8, 4],
        [3, 9],
        [13, 9],
        [5, 5],
        [11, 5],
        [8, 11],
      ])
        s.limb(8, 19, x, y, 1.2, 2.6, LEAF);
    },
  },
  plantTall: {
    h: 34,
    paint(s) {
      pot(s, 3, 26);
      s.limb(8, 26, 8, 8, 1, 1, WOOD);
      for (let i = 0; i < 7; i++) s.limb(8, 20 - i * 2, i % 2 ? 1 + i * 0.6 : 15 - i * 0.6, 15 - i * 2, 0.9, 2, LEAF);
    },
  },
  planter: {
    h: 24,
    paint(s, w, h, _f, season) {
      s.box(0, h - 9, w, 9, STONE, 3);
      const r = LEAVES[season];
      s.ball(5, h - 12, 5, 5, r).ball(11, h - 13, 5, 6, r);
      if (season === 'spring' || season === 'summer')
        s.rect(4, h - 15, 2, 2, '#f39ab8').rect(11, h - 17, 2, 2, '#f7e26b');
    },
  },
  bookcase: {
    h: 34,
    paint(s, w, h) {
      s.box(0, 0, w, h, WOOD, 1);
      for (let j = 0; j < 4; j++) {
        s.rect(1, 2 + j * 8, w - 2, 6, WOOD[0]);
        for (let i = 0; i < 6; i++)
          s.rect(2 + i * 2, 3 + j * 8 + (hash(i, j) > 0.6 ? 1 : 0), 2, 5, CLOTH[Math.floor(hash(i, j, 2) * 8)][3]);
      }
    },
  },
  shelf: {
    h: 34,
    paint(s, w, h) {
      s.rect(0, 0, w, h, STEEL[0]).rect(0, 0, w, 1, STEEL[3]);
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 3; i++)
          s.box(1 + i * 5, 2 + j * 8, 5, 6, hash(i, j, 5) > 0.5 ? PAPER : WOOD, 2).rect(
            2 + i * 5,
            4 + j * 8,
            2,
            1,
            PAPER[4],
          );
        s.rect(0, 8 + j * 8, w, 1, STEEL[2]);
      }
    },
  },
  cabinet: {
    h: 30,
    paint(s, w, h) {
      s.box(1, 0, w - 2, h, STEEL, 2);
      for (let j = 0; j < 3; j++)
        s.box(2, 2 + j * 9, w - 4, 8, STEEL, 2)
          .rect(6, 5 + j * 9, 4, 1, STEEL[4])
          .rect(5, 8 + j * 9, 6, 1, PAPER[3]);
    },
  },
  crate: {
    h: 22,
    paint(s, w, h) {
      s.box(0, 6, w, h - 6, WOOD, 2)
        .box(0, 2, w, 6, WOOD, 3)
        .line(2, 10, w - 3, h - 3, WOOD[1])
        .line(w - 3, 10, 2, h - 3, WOOD[1])
        .rect(5, 12, 6, 3, PAPER[3]);
    },
  },
  sofa: {
    h: 24,
    paint(s, w, h) {
      s.box(0, 4, w, 12, CLOTH[2], 2)
        .box(2, 12, w - 4, 8, CLOTH[2], 3)
        .box(0, 9, 5, 13, CLOTH[2], 2)
        .box(w - 5, 9, 5, 13, CLOTH[2], 2)
        .rect(w / 2, 6, 1, 13, CLOTH[2][1])
        .rect(2, h - 2, 3, 2, WOOD[0])
        .rect(w - 5, h - 2, 3, 2, WOOD[0]);
    },
  },
  pingpong: {
    h: 38,
    paint(s, w, h) {
      s.box(0, 6, w, h - 14, CLOTH[3], 2)
        .rect(2, 8, w - 4, 1, '#fff')
        .rect(2, h - 11, w - 4, 1, '#fff')
        .rect(0, 18, w, 1, '#ffffff')
        .rect(w / 2, 4, 1, h - 12, '#e8eef2')
        .rect(w / 2 - 1, 4, 1, h - 12, STEEL[3])
        .rect(3, h - 8, 2, 8, STEEL[1])
        .rect(w - 5, h - 8, 2, 8, STEEL[1])
        .ball(12, 22, 2.6, 2.6, CLOTH[2])
        .dot(30, 13, '#fff');
    },
  },
  logStand: {
    h: 24,
    paint(s) {
      s.limb(8, 12, 8, 22, 1.5, 2.5, WOOD)
        .poly(
          [
            [1, 6],
            [14, 6],
            [15, 13],
            [0, 13],
          ],
          WOOD,
          0.8,
          0.5,
        )
        .poly(
          [
            [2, 5],
            [13, 5],
            [14, 11],
            [1, 11],
          ],
          PAPER,
          1,
          0.7,
        )
        .rect(4, 7, 7, 1, PAPER[0])
        .rect(3, 9, 8, 1, PAPER[0]);
    },
  },
  mug: {
    h: 26,
    outline: true,
    paint(s) {
      s.box(6, 9, 5, 5, CLOTH[2], 3)
        .rect(11, 10, 1, 3, CLOTH[2][2])
        .rect(7, 9, 3, 1, PAPER[2])
        .dot(8, 6, '#ffffff')
        .dot(9, 4, '#ffffff')
        .dot(8, 2, '#e8e8f0');
    },
  },
  rack: {
    h: 30,
    paint(s, w) {
      s.rect(0, 6, w, 1, STEEL[3])
        .rect(1, 6, 1, 24, STEEL[2])
        .rect(w - 2, 6, 1, 24, STEEL[2]);
      for (let i = 0; i < 4; i++)
        s.poly(
          [
            [2 + i * 3, 8],
            [5 + i * 3, 8],
            [6 + i * 3, 24],
            [1 + i * 3, 24],
          ],
          CLOTH[[2, 5, 1, 4][i]],
          0.8,
          0.4,
        );
      s.box(0, 27, w, 3, WOOD, 2);
    },
  },
  orangeChest: {
    h: 26,
    paint(s, w, h) {
      const o: Ramp = ['#5d1f10', '#8e3414', '#c8541d', '#ea7c2e', '#ffab5a'];
      s.box(0, 10, w, h - 10, o, 2)
        .rect(2, 14, w - 4, 1, GOLD[3])
        .rect(2, h - 4, w - 4, 1, GOLD[3])
        .ball(w / 2, 18, 3, 3, GOLD)
        .rect(5, 17, 6, 3, CLOTH[1][3])
        .rect(w - 11, 17, 6, 3, CLOTH[1][3])
        .box(4, 2, 7, 8, GOLD, 2)
        .rect(5, 3, 5, 6, PAPER[3])
        .ball(20, 7, 2, 3, EMBER, { bias: 0.4 });
    },
  },
  bedGer: {
    h: 22,
    paint(s, w, h) {
      s.box(0, 6, w, h - 6, WOOD, 2)
        .box(2, 5, w - 4, 10, CLOTH[2], 2)
        .rect(2, 10, w - 4, 1, GOLD[3])
        .box(3, 4, 7, 6, CLOTH[5], 3);
    },
  },
  scales: {
    h: 32,
    paint(s, w, h) {
      s.box(1, h - 9, w - 2, 9, CLOTH[7], 2)
        .limb(8, h - 9, 8, 6, 1, 1, GOLD)
        .line(1, 9, 15, 7, GOLD[3])
        .line(2, 9, 0, 16, GOLD[1])
        .line(2, 9, 5, 16, GOLD[1])
        .line(14, 7, 12, 13, GOLD[1])
        .line(14, 7, 15, 13, GOLD[1])
        .rect(0, 16, 6, 2, GOLD[3])
        .rect(11, 13, 5, 2, GOLD[3])
        .ball(8, 5, 1.8, 1.8, GOLD);
    },
  },
  chest: {
    h: 18,
    paint(s, w, h) {
      s.box(1, 6, w - 2, h - 6, WOOD, 2)
        .box(0, 1, w, 7, WOOD, 3)
        .rect(0, 7, w, 1, GOLD[2])
        .rect(2, 1, 2, h - 1, GOLD[2])
        .rect(w - 4, 1, 2, h - 1, GOLD[2])
        .rect(6, 6, 4, 5, GOLD[3])
        .rect(7, 8, 2, 2, INK);
    },
  },
  chestOpen: {
    h: 20,
    paint(s, w, h) {
      s.box(1, 9, w - 2, h - 9, WOOD, 2)
        .box(0, 0, w, 7, WOOD, 1)
        .rect(1, 7, w - 2, 4, INK)
        .rect(2, 11, 2, h - 11, GOLD[2])
        .rect(w - 4, 11, 2, h - 11, GOLD[2]);
    },
  },
  stairsUp: {
    h: 16,
    flat: true,
    paint(s, w) {
      s.rect(0, 0, w, 16, STONE[0]);
      for (let i = 0; i < 5; i++)
        s.rect(2, 13 - i * 3, w - 4, 2, STONE[Math.max(1, 4 - i)]).rect(2, 15 - i * 3, w - 4, 1, STONE[0]);
      s.box(0, 0, 2, 16, WOOD, 3).box(w - 2, 0, 2, 16, WOOD, 3);
    },
  },
  stairsDown: {
    h: 16,
    flat: true,
    paint(s, w) {
      s.rect(0, 0, w, 16, INK);
      for (let i = 0; i < 5; i++) s.rect(2 + i, 1 + i * 3, w - 4 - i * 2, 2, STONE[Math.max(0, 4 - i)]);
      s.rect(0, 0, w, 1, STONE[4])
        .rect(0, 0, 1, 16, STONE[3])
        .rect(w - 1, 0, 1, 16, STONE[3]);
    },
  },
  sealedDoor: {
    h: 34,
    paint(s, w, h) {
      s.box(0, 0, w, h, HAIR[5], 1)
        .box(3, 4, w / 2 - 4, h - 5, HAIR[5], 2)
        .box(w / 2 + 1, 4, w / 2 - 4, h - 5, HAIR[5], 2);
      for (let i = 0; i < 4; i++) s.dot(5, 8 + i * 7, GOLD[3]).dot(w - 6, 8 + i * 7, GOLD[3]);
      s.ball(w / 2, 17, 6, 6, GOLD)
        .rect(w / 2 - 1, 15, 2, 5, INK)
        .line(w / 2 - 4, 20, w / 2 + 4, 13, INK);
    },
  },
  gate: {
    h: 34,
    paint(s, w, h) {
      s.box(0, 0, w, 5, STONE, 3);
      for (let i = 1; i < w; i += 6) s.limb(i + 1, 4, i + 1, h - 2, 1.3, 1.3, STEEL);
      s.box(0, 14, w, 3, STEEL, 2)
        .box(0, 25, w, 3, STEEL, 2)
        .ball(w / 2, 20, 5, 5, GOLD);
    },
  },
  lever: {
    h: 24,
    paint(s) {
      s.box(2, 14, 12, 9, STONE, 2).limb(8, 16, 13, 4, 1.2, 1.2, WOOD).ball(13, 3, 2.4, 2.4, CLOTH[2], { bias: 0.2 });
    },
  },
  pillar: {
    h: 48,
    paint(s, w, h) {
      s.limb(8, 6, 8, h - 6, 5.4, 5.8, RUIN)
        .box(0, 0, w, 6, RUIN, 3)
        .box(0, h - 6, w, 6, RUIN, 2)
        .line(6, 12, 9, 22, RUIN[0])
        .line(9, 22, 7, 28, RUIN[0]);
    },
  },
  brazier: {
    h: 34,
    frames: 2,
    paint(s, _w, h, f) {
      s.limb(8, h - 14, 8, h - 3, 1.6, 2.6, HAIR[5]).box(2, h - 4, 12, 4, HAIR[5], 2);
      flame(s, 8, h - 17, f);
      s.poly(
        [
          [1, h - 19],
          [15, h - 19],
          [12, h - 13],
          [4, h - 13],
        ],
        GOLD,
        0.8,
        0.3,
      );
    },
  },
  brazierCold: {
    h: 34,
    paint(s, _w, h) {
      s.limb(8, h - 14, 8, h - 3, 1.6, 2.6, HAIR[5])
        .box(2, h - 4, 12, 4, HAIR[5], 2)
        .poly(
          [
            [1, h - 19],
            [15, h - 19],
            [12, h - 13],
            [4, h - 13],
          ],
          GOLD,
          0.6,
          0.2,
        )
        .rect(4, h - 20, 8, 1, HAIR[0][2]);
    },
  },
  lampStone: {
    h: 30,
    frames: 2,
    paint(s, _w, h, f) {
      s.box(3, h - 6, 10, 6, RUIN, 2)
        .limb(8, h - 7, 8, h - 16, 2, 2, RUIN)
        .box(3, 4, 10, 11, RUIN, 2)
        .rect(5, 6, 6, 7, f ? '#ffd98a' : '#ffe9b0')
        .rect(7, 8, 2, 4, '#ffffff')
        .poly(
          [
            [1, 4],
            [15, 4],
            [8, -1],
          ],
          RUIN,
          0.8,
          0.4,
        );
    },
  },
  tablet: rune((s) => {
    for (let i = 0; i < 5; i++) s.rect(4, 6 + i * 3, 8 - ((i * 3) % 4), 1, GLOW);
  }),
  plaque: {
    h: 18,
    paint(s, w, h) {
      s.box(1, 3, w - 2, h - 6, GOLD, 1)
        .rect(3, 6, 9, 1, GOLD[4])
        .rect(3, 8, 7, 1, GOLD[4])
        .rect(3, 10, 8, 1, GOLD[4])
        .rect(3, h - 3, 2, 3, STONE[1])
        .rect(w - 5, h - 3, 2, 3, STONE[1]);
    },
  },
  runeDawn: rune((s) => {
    s.rect(3, 15, 10, 1, GLOW)
      .ball(8, 14, 3, 3, GOLD, { bias: 0.4, clip: (_, y) => y < 15 })
      .rect(8, 7, 1, 3, GLOW)
      .dot(4, 10, GLOW)
      .dot(12, 10, GLOW);
  }),
  runeNoon: rune((s) => {
    s.ball(8, 11, 3, 3, GOLD, { bias: 0.4 });
    for (const [x, y] of [
      [8, 5],
      [8, 17],
      [2, 11],
      [14, 11],
      [4, 7],
      [12, 7],
      [4, 15],
      [12, 15],
    ])
      s.dot(x, y, GLOW);
  }),
  runeDusk: rune((s) => {
    s.rect(3, 11, 10, 1, GLOW)
      .ball(7, 12, 3, 3, GOLD, { bias: 0.1, clip: (_, y) => y > 11 })
      .rect(12, 5, 1, 5, GLOW)
      .rect(11, 4, 3, 2, GOLD[4]);
  }),
  runeNight: rune((s) => {
    s.ball(7, 11, 4, 4, ICE, { bias: 0.3 }).ball(9, 10, 3.4, 3.6, RUIN, { bias: -0.2 });
    for (const [x, y] of [
      [12, 6],
      [13, 10],
      [12, 15],
      [4, 5],
      [4, 17],
      [9, 18],
      [13, 19],
    ])
      s.dot(x, y, '#ffffff');
  }),
  classStone: {
    h: 44,
    frames: 2,
    paint(s, _w, h, f) {
      s.poly(
        [
          [1, h],
          [0, 8],
          [6, 0],
          [12, 1],
          [16, 9],
          [15, h],
        ],
        RUIN,
        0.85,
        0.3,
      );
      for (let i = 0; i < 6; i++)
        s.ball(5 + (i % 2) * 6, 10 + Math.floor(i / 2) * 9, 2.4, 3, i % 2 === f ? ICE : STEEL, { bias: 0.1 });
    },
  },
  portal: {
    h: 40,
    flat: true,
    frames: 2,
    outline: false,
    paint(s, w, h, f) {
      for (let r = 1; r > 0.1; r -= 0.18)
        s.ball(w / 2, h / 2, (w / 2 - 1) * r, (h / 2 - 1) * r, r > 0.6 ? ICE : VOID, {
          bias: Math.sin(r * 9 + f * 2) * 0.3 + 0.2,
        });
      s.fade(200);
    },
  },
  throne: {
    h: 46,
    paint(s, w, h) {
      s.box(4, 2, w - 8, h - 2, RUIN, 2)
        .poly(
          [
            [4, 6],
            [w / 2, -8],
            [w - 4, 6],
          ],
          GOLD,
          0.9,
          0.4,
        )
        .box(8, 8, w - 16, 20, CLOTH[2], 2)
        .box(0, 24, 7, h - 24, RUIN, 3)
        .box(w - 7, 24, 7, h - 24, RUIN, 3)
        .box(6, 30, w - 12, 8, CLOTH[2], 3);
    },
  },
  rubble: {
    h: 18,
    paint(s, _w, h) {
      s.ball(6, h - 6, 6, 5.5, RUIN)
        .ball(12, h - 4, 4, 4, RUIN)
        .ball(9, h - 11, 4, 3.6, RUIN);
    },
  },
  block: {
    h: 24,
    paint(s, w, h) {
      s.box(0, 0, w, 10, RUIN, 3)
        .box(0, 9, w, h - 9, RUIN, 2)
        .rect(4, 13, 8, 1, GLOW)
        .rect(4, 18, 8, 1, GLOW)
        .rect(4, 13, 1, 6, GLOW)
        .rect(11, 13, 1, 6, GLOW);
    },
  },
  plate: {
    h: 16,
    flat: true,
    paint(s) {
      s.box(1, 1, 14, 14, RUIN, 1)
        .rect(4, 4, 8, 8, RUIN[0])
        .rect(5, 5, 6, 1, GLOW)
        .rect(5, 10, 6, 1, GLOW)
        .rect(5, 5, 1, 6, GLOW)
        .rect(10, 5, 1, 6, GLOW);
    },
  },
  whiteTree: {
    h: 52,
    paint(s, _w, h) {
      s.limb(8, h - 2, 8, h - 26, 2.4, 1.6, CLOTH[5])
        .limb(8, h - 18, 2, h - 30, 1.2, 0.8, CLOTH[5])
        .limb(8, h - 20, 14, h - 32, 1.2, 0.8, CLOTH[5]);
      for (const [x, y, r] of [
        [8, 12, 7],
        [3, 19, 5],
        [13, 19, 5],
        [8, 22, 5],
      ])
        s.ball(x, y, r, r - 1, ICE, { bias: 0.25 });
    },
  },
  lectern: {
    h: 30,
    frames: 2,
    paint(s, _w, h, f) {
      s.limb(8, 14, 8, h - 4, 1.8, 2.4, WOOD)
        .box(3, h - 4, 10, 4, WOOD, 2)
        .poly(
          [
            [0, 8],
            [16, 8],
            [15, 15],
            [1, 15],
          ],
          HAIR[0],
          0.6,
          0.2,
        )
        .poly(
          [
            [1, 6],
            [7, 8],
            [8, 13],
            [2, 12],
          ],
          PAPER,
          1,
          0.7,
        )
        .poly(
          [
            [15, 6],
            [9, 8],
            [8, 13],
            [14, 12],
          ],
          PAPER,
          0.8,
          0.5,
        );
      if (f) s.dot(4, 3, VOID[4]).dot(11, 1, VOID[4]).dot(8, 4, VOID[4]);
    },
  },
  grounds: {
    h: 16,
    flat: true,
    outline: false,
    paint(s) {
      for (let i = 0; i < 16; i++) s.rect(1 + hash(i, 1) * 13, 2 + hash(i, 2) * 12, 2, 1, SOIL[i % 2]);
    },
  },
  marker: { h: 16, flat: true, outline: false, paint() {} },
  registrar: { h: 72, paint() {} },
  sentinel: { h: 84, paint() {} },
  // Street
  lamp: {
    h: 48,
    paint(s, _w, h) {
      s.limb(8, h - 2, 8, 6, 1.2, 0.9, HAIR[5])
        .rect(6, h - 4, 5, 4, HAIR[5][1])
        .limb(8, 5, 13, 3, 0.9, 0.9, HAIR[5])
        .ball(13, 5, 2.6, 2, GOLD, { bias: 0.5 });
    },
  },
  signal: {
    h: 42,
    frames: 2,
    paint(s, _w, h, f) {
      s.limb(8, h - 2, 8, 10, 1, 1, HAIR[5])
        .box(5, 0, 7, 16, HAIR[0], 2)
        .rect(7, 2, 3, 3, f ? '#ff4e4e' : '#4a1a20')
        .rect(7, 6, 3, 3, '#4a3a18')
        .rect(7, 10, 3, 3, f ? '#1a4a28' : '#5dff8a');
    },
  },
  bench: {
    h: 18,
    paint(s, w, h) {
      s.box(0, 3, w, 4, WOOD, 3)
        .box(0, 9, w, 4, WOOD, 3)
        .rect(1, 13, 2, h - 13, HAIR[5][1])
        .rect(w - 3, 13, 2, h - 13, HAIR[5][1]);
    },
  },
  busStop: {
    h: 42,
    paint(s, w, h) {
      s.box(0, 0, w, 5, CLOTH[1], 3)
        .rect(1, 5, 2, h - 5, STEEL[1])
        .rect(w - 3, 5, 2, h - 5, STEEL[1])
        .rect(3, 8, w - 6, 20, '#9fc6d8')
        .rect(4, 9, 3, 16, '#d8eef6')
        .box(5, 30, w - 10, 3, WOOD, 3)
        .box(w - 12, 9, 8, 14, CLOTH[4], 3);
    },
  },
  stall: {
    h: 36,
    paint(s, w, h) {
      for (let i = 0; i < w; i += 8)
        s.poly(
          [
            [i, 0],
            [i + 8, 0],
            [i + 8, 9],
            [i, 9],
          ],
          (i / 8) % 2 ? CLOTH[5] : CLOTH[2],
          0.9,
          0.6,
        );
      s.rect(1, 9, 2, 24, WOOD[1])
        .rect(w - 3, 9, 2, 24, WOOD[1])
        .box(0, 21, w, h - 21, WOOD, 2);
      for (let i = 0; i < 5; i++) s.ball(5 + i * 5.5, 20, 2.6, 1.8, GOLD);
    },
  },
  carousel: {
    h: 54,
    paint(s, w, h) {
      s.box(1, h - 9, w - 2, 9, CLOTH[2], 2).rect(w / 2 - 2, 16, 4, h - 24, GOLD[2]);
      for (const x of [5, 13, 21, 28])
        s.rect(x, 18, 1, h - 27, GOLD[3]).ball(x, h - 20 + (x % 3) * 2, 3.4, 2.4, CLOTH[[5, 1, 4, 7][x % 4]]);
      s.poly(
        [
          [-1, 19],
          [w / 2, 1],
          [w + 1, 19],
        ],
        CLOTH[1],
        0.8,
        0.4,
      )
        .rect(0, 18, w, 3, GOLD[3])
        .ball(w / 2, 2, 2, 2, GOLD);
    },
  },
  signpost: {
    h: 28,
    paint(s, _w, h) {
      s.limb(8, 6, 8, h - 1, 1.2, 1.4, WOOD)
        .poly(
          [
            [1, 3],
            [13, 3],
            [16, 6],
            [13, 10],
            [1, 10],
          ],
          WOOD,
          0.95,
          0.7,
        )
        .rect(3, 5, 8, 1, WOOD[0])
        .rect(3, 7, 6, 1, WOOD[0]);
    },
  },
  ovoo: {
    h: 40,
    paint(s, w, h, _f, season) {
      s.poly(
        [
          [1, h],
          [6, h - 12],
          [w / 2 - 4, h - 21],
          [w / 2 + 4, h - 21],
          [w - 6, h - 12],
          [w - 1, h],
        ],
        STONE,
        0.8,
        0.3,
      );
      for (let i = 0; i < 14; i++) s.ball(5 + hash(i, 1) * (w - 10), h - 3 - hash(i, 2) * 12, 3, 2.4, STONE);
      s.limb(w / 2, h - 20, w / 2, 2, 0.9, 0.9, WOOD);
      const B = CLOTH[6];
      const blue: Ramp = ['#123a7a', '#1d56a8', '#2f7ed4', '#62a9ee', '#b2dcff'];
      for (let i = 0; i < 4; i++)
        s.limb(w / 2, 4 + i * 5, w / 2 + (i % 2 ? -9 : 10), 9 + i * 5, 1.5, 0.9, i === 2 ? B : blue);
      if (season === 'winter') s.rect(w / 2 - 5, h - 21, 10, 2, SNOW[4]);
    },
  },
  larch: {
    h: 54,
    paint(s, _w, h, _f, season) {
      s.limb(8, h - 2, 8, h - 14, 1.8, 1.4, WOOD);
      const r = LEAVES[season];
      const g: Ramp = season === 'winter' ? ['#1c3a34', '#2b5146', '#446d5c', '#d5e2ec', '#ffffff'] : r;
      for (const [y, half] of [
        [h - 22, 11],
        [h - 32, 9],
        [h - 42, 6.5],
      ] as const)
        s.poly(
          [
            [8 - half, y + 13],
            [8 + half, y + 13],
            [8, y - 8],
          ],
          g,
          0.95,
          0.15,
          'y',
        );
    },
  },
};

/** Forest trees come in three shapes. */
export function treeArt(variant: number, season: Season): HTMLCanvasElement {
  const s = new Sculpt(32, 56);
  const r = LEAVES[season];
  const snowy: Ramp = ['#1c3a34', '#2b5146', '#446d5c', '#d5e2ec', '#ffffff'];
  if (variant < 2) {
    s.limb(16, 53, 16, 42, 2.2, 1.8, WOOD);
    const g = variant === 0 ? (season === 'winter' ? snowy : LEAF) : season === 'winter' ? snowy : r;
    for (const [y, half] of [
      [34, 13],
      [24, 11],
      [14, 8],
    ] as const)
      s.poly(
        [
          [16 - half, y + 13],
          [16 + half, y + 13],
          [16, y - 9],
        ],
        g,
        0.95,
        0.12,
        'y',
      );
  } else {
    s.limb(16, 53, 15, 26, 2, 1.4, CLOTH[5]);
    for (const y of [32, 38, 45]) s.rect(14, y, 3, 1, HAIR[0][1]);
    if (season === 'winter')
      for (const [x, y] of [
        [6, 14],
        [24, 12],
        [15, 6],
        [27, 22],
        [4, 24],
      ])
        s.limb(15, 30, x, y, 1, 0.6, CLOTH[5]);
    else
      for (const [x, y, q] of [
        [15, 13, 10],
        [8, 22, 7],
        [23, 21, 7],
      ])
        s.ball(x, y, q, q - 1, r);
  }
  return s.outline().canvas();
}

export function carArt(kind: number, right: boolean): HTMLCanvasElement {
  const bus = kind === 3;
  const s = new Sculpt(bus ? 52 : 34, 24);
  const paint = [CLOTH[5], CLOTH[2], CLOTH[6], CLOTH[1]][kind % 4];
  if (bus) {
    s.box(1, 1, 50, 18, paint, 2).rect(4, 4, 40, 6, '#17375c');
    for (let i = 0; i < 6; i++) s.rect(5 + i * 7, 4, 5, 6, '#bfe8f4');
    s.rect(1, 13, 50, 2, GOLD[3]).rect(45, 4, 5, 9, '#bfe8f4');
  } else {
    s.poly(
      [
        [7, 9],
        [11, 2],
        [24, 2],
        [29, 9],
      ],
      paint,
      0.95,
      0.6,
    )
      .box(1, 8, 32, 10, paint, 2)
      .poly(
        [
          [10, 9],
          [13, 4],
          [17, 4],
          [17, 9],
        ],
        ICE,
        0.9,
        0.7,
      )
      .poly(
        [
          [19, 9],
          [19, 4],
          [23, 4],
          [26, 9],
        ],
        ICE,
        0.9,
        0.6,
      );
  }
  const W = s.w;
  s.rect(W - 3, 11, 2, 3, '#fff0a0').rect(1, 11, 2, 3, '#ff4e4e');
  for (const x of [bus ? 11 : 8, W - (bus ? 11 : 8)]) s.ball(x, 19, 3.6, 3.6, HAIR[0]).ball(x, 19, 1.5, 1.5, STEEL);
  s.outline();
  const c = document.createElement('canvas');
  c.width = s.w;
  c.height = s.h;
  s.blit(c.getContext('2d')!, 0, 0, !right);
  return c;
}

export interface BuiltProp {
  frames: HTMLCanvasElement[];
  flat: boolean;
}

export function propArt(kind: string, w: number, season: Season): BuiltProp {
  const art = PROP_ART[kind];
  if (!art) throw new Error(`No art for prop "${kind}"`);
  if (kind === 'registrar' || kind === 'sentinel') return { frames: [ENEMY_ART[kind]().canvas()], flat: false };
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < (art.frames ?? 1); f++) {
    // Two spare pixels all round so outlines and overhangs are not cut off.
    const s = new Sculpt(w * T, art.h);
    art.paint(s, w * T, art.h, f, season);
    const out = new Sculpt(w * T + 4, art.h + 4);
    for (let y = 0; y < s.h; y++)
      out.data.set(s.data.subarray(y * s.w * 4, (y + 1) * s.w * 4), ((y + 2) * out.w + 2) * 4);
    if (!art.flat && art.outline !== false) out.outline();
    frames.push(out.canvas());
  }
  return { frames, flat: !!art.flat };
}
