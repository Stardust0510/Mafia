import type { ClassId, Dir, Look } from '../core/types';
import { CLOTH, GOLD, HAIR, INK, SKIN, STEEL, WOOD, type Ramp } from './palette';
import { Sculpt } from './sculpt';

export const WALK_W = 16;
export const WALK_H = 24;
const DIR_ROW: Record<Dir, number> = { down: 0, left: 1, right: 2, up: 3 };

/** One 16x24 overworld frame. Frame 0 stands; 1 and 2 are the two strides. */
function walker(look: Look, dir: Dir, frame: number): Sculpt {
  const s = new Sculpt(WALK_W, WALK_H);
  const cloth = CLOTH[look.color];
  const trim = CLOTH[look.trim];
  const hair = HAIR[look.hairColor];
  const skin = SKIN[look.skin];
  const bob = frame ? 1 : 0;
  const side = dir === 'left' || dir === 'right';
  const long = look.outfit === 'deel' || look.outfit === 'robe' || look.outfit === 'coat';
  const legs: Ramp = look.outfit === 'armor' ? STEEL : look.outfit === 'casual' ? CLOTH[0] : cloth;
  const y = 10 + bob; // top of the torso

  // Legs
  const stride = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  if (side) {
    s.rect(6 - stride * 2, 18, 2, 4 - Math.abs(stride), legs[1]).rect(8 + stride * 2, 18, 2, 4, legs[2]);
    s.rect(5 - stride * 2, 21 - Math.abs(stride), 3, 1, INK).rect(7 + stride * 2, 22, 3, 1, INK);
  } else {
    const l = frame === 1 ? 1 : 0;
    const r = frame === 2 ? 1 : 0;
    s.rect(5, 18, 3, 4 - l, legs[2]).rect(8, 18, 3, 4 - r, legs[1]);
    s.rect(5, 21 - l, 3, 1, INK).rect(8, 21 - r, 3, 1, INK);
  }
  // Torso
  const w = side ? 6 : 8;
  const x = side ? 5 : 4;
  s.box(x, y, w, 8, cloth, 2);
  if (long) s.box(x, y + 6, w, look.outfit === 'robe' ? 6 - bob : 4, cloth, 2);
  if (look.outfit === 'armor') s.box(x, y, w, 3, STEEL, 3).rect(x, y + 5, w, 1, trim[3]);
  if (look.outfit === 'deel') s.rect(x, y + 5, w, 1, trim[3]);
  if (look.outfit === 'robe') s.rect(x, y + 10 - bob, w, 1, trim[3]);
  if (dir === 'down') {
    if (look.outfit === 'suit')
      s.rect(7, y, 2, 4, '#f4efe6')
        .rect(7, y + 1, 1, 4, trim[2])
        .dot(6, y, cloth[4])
        .dot(9, y, cloth[4]);
    if (look.outfit === 'deel') s.line(8, y, 11, y + 3, trim[3]);
    if (look.outfit === 'coat') s.rect(7, y, 2, 9, cloth[0]).rect(6, y, 4, 1, trim[3]);
    if (look.outfit === 'casual') s.rect(4, y + 3, 8, 1, trim[3]);
    if (look.outfit === 'robe') s.rect(7, y, 2, 10, trim[3]);
  }
  // Arms swing against the legs
  if (side) {
    s.rect(7 + stride, y + 1, 2, 5, cloth[1]).rect(7 + stride, y + 6, 2, 1, skin[2]);
  } else {
    s.rect(3, y + 1, 2, 5 - (frame === 1 ? 1 : 0), cloth[3]).rect(11, y + 1, 2, 5 - (frame === 2 ? 1 : 0), cloth[1]);
    s.rect(3, y + 6 - (frame === 1 ? 1 : 0), 2, 1, skin[3]).rect(11, y + 6 - (frame === 2 ? 1 : 0), 2, 1, skin[2]);
  }
  // Head
  const hy = 1 + bob;
  const face = side ? 4 : 3;
  s.rect(face, hy + 2, 10 - (side ? 1 : 0), 8, skin[3]).rect(face + 1, hy + 9, 8 - (side ? 1 : 0), 1, skin[2]);
  s.rect(face + 8 - (side ? 1 : 0), hy + 4, 2, 5, skin[2]);
  const cap = (h: number) => s.ball(7.5, hy + 4, 5.6, 5, hair, { clip: (_, py) => py < hy + h });
  if (look.hair !== 'bald') {
    cap(dir === 'up' ? 10 : 4);
    if (dir === 'up') s.rect(4, hy + 7, 8, 2, hair[1]);
    if (dir === 'down')
      s.rect(2, hy + 3, 2, 3, hair[2])
        .rect(12, hy + 3, 2, 3, hair[1])
        .dot(6, hy + 4, hair[2])
        .dot(5, hy + 4, hair[2])
        .dot(10, hy + 4, hair[1]);
    if (dir === 'left') s.rect(9, hy + 3, 4, 6, hair[1]).rect(4, hy + 3, 2, 2, hair[3]);
    if (dir === 'right') s.rect(3, hy + 3, 4, 6, hair[2]).rect(10, hy + 3, 2, 2, hair[2]);
    if (look.hair === 'spiky')
      [3, 6, 9, 12].forEach((px, i) => s.dot(px, hy - 1 + (i % 2), hair[3]).dot(px, hy, hair[2]));
    if (look.hair === 'bun') s.ball(7.5, hy - 0.2, 2.4, 1.8, hair);
    if (look.hair === 'long' || look.hair === 'bob') {
      const n = look.hair === 'long' ? 12 : 9;
      if (dir === 'up') s.rect(3, hy + 5, 10, n - 5, hair[1]).rect(5, hy + 5, 3, n - 6, hair[2]);
      else if (dir === 'down') s.rect(2, hy + 4, 2, n - 4, hair[2]).rect(12, hy + 4, 2, n - 4, hair[1]);
      else s.rect(dir === 'left' ? 9 : 3, hy + 4, 4, n - 4, hair[1]);
    }
    if (look.hair === 'braids') {
      if (dir === 'up')
        s.rect(4, hy + 8, 2, 7, hair[2])
          .rect(10, hy + 8, 2, 7, hair[1])
          .dot(4, hy + 14, trim[3])
          .dot(11, hy + 14, trim[3]);
      else if (dir === 'down')
        s.rect(2, hy + 5, 2, 8, hair[2])
          .rect(12, hy + 5, 2, 8, hair[1])
          .rect(2, hy + 12, 2, 1, trim[3])
          .rect(12, hy + 12, 2, 1, trim[3]);
      else s.rect(dir === 'left' ? 10 : 4, hy + 7, 2, 7, hair[1]).rect(dir === 'left' ? 10 : 4, hy + 13, 2, 1, trim[3]);
    }
  } else if (dir === 'up') s.ball(7.5, hy + 5, 5, 5, skin);
  else s.ball(7.5, hy + 4, 5, 4, skin, { clip: (_, py) => py < hy + 4 });
  // Face
  const eye = INK;
  if (dir === 'down') {
    s.rect(5, hy + 5, 1, 2, eye)
      .rect(10, hy + 5, 1, 2, eye)
      .dot(4, hy + 7, '#ea8a78')
      .dot(11, hy + 7, '#ea8a78')
      .rect(7, hy + 8, 2, 1, skin[1]);
    if (look.beard) s.rect(5, hy + 8, 6, 2, hair[2]).rect(7, hy + 8, 2, 1, skin[1]);
    if (look.glasses)
      s.rect(4, hy + 5, 3, 1, STEEL[4])
        .rect(9, hy + 5, 3, 1, STEEL[4])
        .dot(7, hy + 5, STEEL[2])
        .dot(8, hy + 5, STEEL[2]);
  } else if (side) {
    const ex = dir === 'left' ? 5 : 10;
    s.rect(ex, hy + 5, 1, 2, eye);
    if (look.beard) s.rect(dir === 'left' ? 4 : 8, hy + 8, 4, 2, hair[2]);
    if (look.glasses) s.rect(dir === 'left' ? 4 : 9, hy + 5, 3, 1, STEEL[4]);
  }
  // Hats
  if (look.hat === 'fur')
    s.box(3, hy + 1, 10, 3, HAIR[1], 2)
      .ball(7.5, hy + 0.5, 3.5, 2.4, cloth)
      .dot(7, hy - 1, trim[3]);
  if (look.hat === 'hood')
    s.ball(7.5, hy + 4, 6, 5.4, cloth, { clip: (px, py) => py < hy + 4 || px < 4 || px > 11 || dir === 'up' });
  if (look.hat === 'circlet')
    s.rect(3, hy + 3, 10, 1, GOLD[3])
      .dot(7, hy + 3, ICEBLUE)
      .dot(8, hy + 3, ICEBLUE);
  if (look.hat === 'helm') s.ball(7.5, hy + 3, 5.8, 4, STEEL, { clip: (_, py) => py < hy + 4 });
  return s.outline();
}
const ICEBLUE = '#a8ecff';

/** Sheet layout: 3 frames across, rows down/left/right/up. */
export function walkSheet(look: Look, ghost = false): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = WALK_W * 3;
  c.height = WALK_H * 4;
  const ctx = c.getContext('2d')!;
  for (const dir of Object.keys(DIR_ROW) as Dir[]) {
    for (let f = 0; f < 3; f++) {
      const s = walker(look, dir, f);
      if (ghost) s.fade(170);
      s.blit(ctx, f * WALK_W, DIR_ROW[dir] * WALK_H);
    }
  }
  return c;
}

/** 48x48 bust used in dialogue and menus. */
export function portrait(look: Look, ghost = false): HTMLCanvasElement {
  const s = new Sculpt(48, 48);
  const cloth = CLOTH[look.color];
  const trim = CLOTH[look.trim];
  const hair = HAIR[look.hairColor];
  const skin = SKIN[look.skin];
  // Hair behind the head
  if (look.hair === 'long')
    s.poly(
      [
        [10, 18],
        [38, 18],
        [41, 46],
        [7, 46],
      ],
      hair,
      0.45,
      0.1,
    );
  if (look.hair === 'bob')
    s.poly(
      [
        [11, 14],
        [37, 14],
        [39, 34],
        [9, 34],
      ],
      hair,
      0.45,
      0.1,
    );
  if (look.hair === 'bun') s.ball(24, 4.5, 6.5, 5, hair);
  // Shoulders and clothes
  s.poly(
    [
      [4, 48],
      [7, 40],
      [17, 36],
      [31, 36],
      [41, 40],
      [44, 48],
    ],
    look.outfit === 'armor' ? STEEL : cloth,
    0.8,
    0.25,
  );
  s.limb(24, 30, 24, 38, 5, 5.5, skin, -0.2);
  if (look.outfit === 'suit') {
    s.poly(
      [
        [18, 37],
        [30, 37],
        [24, 48],
      ],
      CLOTH[5],
      0.95,
      0.7,
    ).poly(
      [
        [23, 39],
        [26, 39],
        [27, 48],
        [22, 48],
      ],
      trim,
      0.7,
      0.4,
    );
    s.poly(
      [
        [13, 38],
        [19, 36],
        [23, 48],
        [17, 48],
      ],
      cloth,
      0.95,
      0.6,
    ).poly(
      [
        [35, 38],
        [29, 36],
        [25, 48],
        [31, 48],
      ],
      cloth,
      0.4,
      0.15,
    );
  } else if (look.outfit === 'deel') {
    s.poly(
      [
        [17, 35],
        [31, 35],
        [30, 40],
        [18, 40],
      ],
      trim,
      0.8,
      0.5,
    );
    for (let i = 0; i < 12; i++) s.rect(25 + i, 39 + Math.floor(i * 0.7), 2, 2, trim[3]);
  } else if (look.outfit === 'robe') {
    s.poly(
      [
        [14, 38],
        [22, 36],
        [25, 48],
        [19, 48],
      ],
      trim,
      0.9,
      0.6,
    ).poly(
      [
        [34, 38],
        [27, 36],
        [25, 48],
        [30, 48],
      ],
      trim,
      0.5,
      0.2,
    );
  } else if (look.outfit === 'coat') {
    s.poly(
      [
        [12, 40],
        [18, 32],
        [24, 42],
        [22, 48],
        [14, 48],
      ],
      cloth,
      1,
      0.5,
    )
      .poly(
        [
          [36, 40],
          [30, 32],
          [24, 42],
          [26, 48],
          [34, 48],
        ],
        cloth,
        0.45,
        0.1,
      )
      .rect(24, 42, 1, 6, trim[3]);
  } else if (look.outfit === 'armor') {
    s.ball(9, 41, 7, 5.5, STEEL)
      .ball(39, 41, 7, 5.5, STEEL)
      .poly(
        [
          [18, 38],
          [30, 38],
          [28, 42],
          [20, 42],
        ],
        trim,
        0.8,
        0.4,
      )
      .rect(23, 42, 2, 6, STEEL[1]);
  } else
    s.poly(
      [
        [17, 36],
        [31, 36],
        [28, 41],
        [20, 41],
      ],
      trim,
      0.8,
      0.5,
    );
  // Head
  s.ball(12.5, 23, 2.6, 3.6, skin, { bias: -0.05 }).ball(35.5, 23, 2.6, 3.6, skin, { bias: -0.2 });
  s.ball(24, 20, 11.2, 12, skin, { bias: 0.12 });
  s.ball(24, 25, 9.6, 8.4, skin, { bias: 0.14 });
  // Eyes
  for (const ex of [17, 27]) {
    s.rect(ex, 21, 4, 4, '#fffaf2')
      .rect(ex + 1, 21, 2, 4, HAIR[0][1])
      .dot(ex + 1, 22, '#ffffff')
      .rect(ex, 20, 4, 1, INK);
    s.rect(ex - (ex < 24 ? 0 : 0), 17, 5, 1, hair[1]);
  }
  s.dot(24, 26, skin[1]).dot(23, 26, skin[2]).dot(24, 25, skin[2]);
  s.rect(21, 29, 6, 1, skin[0]).rect(22, 30, 4, 1, skin[1]);
  s.rect(14, 26, 3, 1, '#ee9c86').rect(31, 26, 3, 1, '#dc8672');
  if (look.beard) {
    s.ball(24, 30, 8.6, 4.6, hair, { clip: (_, y) => y > 27 })
      .rect(20, 27, 8, 1, hair[2])
      .rect(21, 29, 6, 1, skin[0]);
  }
  // Hair in front
  const top = (h: number, rx = 12.6) => s.ball(24, 16, rx, 13, hair, { clip: (_, y) => y < h });
  switch (look.hair) {
    case 'short':
      top(14);
      s.poly(
        [
          [11, 12],
          [16, 12],
          [13, 22],
          [11, 20],
        ],
        hair,
        0.7,
        0.4,
      )
        .poly(
          [
            [32, 12],
            [37, 12],
            [37, 20],
            [35, 22],
          ],
          hair,
          0.4,
          0.1,
        )
        .poly(
          [
            [14, 12],
            [30, 12],
            [22, 18],
          ],
          hair,
          0.8,
          0.4,
        );
      break;
    case 'long':
    case 'bob':
      top(13, 13);
      s.poly(
        [
          [10, 12],
          [17, 11],
          [14, 24],
          [12, 34],
          [9, 32],
        ],
        hair,
        0.8,
        0.4,
      )
        .poly(
          [
            [31, 11],
            [38, 12],
            [39, 32],
            [36, 34],
            [34, 24],
          ],
          hair,
          0.4,
          0.1,
        )
        .poly(
          [
            [15, 11],
            [33, 11],
            [30, 17],
            [25, 14],
            [18, 18],
          ],
          hair,
          0.8,
          0.35,
        );
      break;
    case 'bun':
      top(13);
      s.poly(
        [
          [11, 12],
          [22, 11],
          [13, 21],
        ],
        hair,
        0.85,
        0.5,
      ).poly(
        [
          [37, 12],
          [23, 11],
          [35, 21],
        ],
        hair,
        0.5,
        0.15,
      );
      break;
    case 'braids':
      top(13);
      s.poly(
        [
          [11, 12],
          [23, 11],
          [13, 19],
        ],
        hair,
        0.85,
        0.5,
      ).poly(
        [
          [37, 12],
          [24, 11],
          [35, 19],
        ],
        hair,
        0.5,
        0.15,
      );
      for (let i = 0; i < 6; i++)
        s.ball(10.5 - (i > 3 ? 1 : 0), 24 + i * 4, 3, 2.6, hair).ball(
          37.5 + (i > 3 ? 1 : 0),
          24 + i * 4,
          3,
          2.6,
          hair,
          { bias: -0.18 },
        );
      s.rect(7, 41, 5, 2, trim[3]).rect(36, 41, 5, 2, trim[2]);
      break;
    case 'spiky':
      top(12);
      for (const [x, y, t] of [
        [11, 14, 5],
        [15, 11, 0],
        [21, 10, -1],
        [28, 10, 0],
        [34, 12, 3],
        [38, 16, 8],
      ])
        s.poly(
          [
            [x - 4, y + 4],
            [x + 4, y + 4],
            [x + (x < 24 ? -3 : 3), t],
          ],
          hair,
          0.85,
          0.3,
        );
      s.poly(
        [
          [12, 12],
          [18, 12],
          [14, 20],
        ],
        hair,
        0.7,
        0.4,
      )
        .poly(
          [
            [20, 12],
            [27, 12],
            [22, 18],
          ],
          hair,
          0.7,
          0.4,
        )
        .poly(
          [
            [29, 12],
            [36, 12],
            [34, 20],
          ],
          hair,
          0.4,
          0.2,
        );
      break;
    case 'bald':
      s.ball(20, 11, 3, 2, skin, { bias: 0.35 });
  }
  if (look.glasses) {
    for (const x of [15, 26]) {
      s.rect(x, 19, 7, 1, STEEL[0])
        .rect(x, 25, 7, 1, STEEL[1])
        .rect(x, 19, 1, 7, STEEL[0])
        .rect(x + 7, 19, 1, 7, STEEL[0])
        .dot(x + 2, 21, '#ffffff')
        .dot(x + 1, 22, '#dff2ff');
    }
    s.rect(23, 21, 3, 1, STEEL[0]);
  }
  if (look.hat === 'fur')
    s.poly(
      [
        [14, 9],
        [24, -2],
        [34, 9],
      ],
      cloth,
      0.8,
      0.3,
    )
      .limb(12, 11, 36, 11, 4.2, 4.2, HAIR[1])
      .dot(24, 0, trim[4])
      .rect(23, 1, 3, 3, trim[3]);
  if (look.hat === 'circlet')
    s.rect(12, 13, 24, 2, GOLD[3]).rect(12, 15, 24, 1, GOLD[1]).ball(24, 13.5, 2.5, 3, CLOTH[6]);
  if (look.hat === 'hood') {
    const r = (x: number, y: number) => ((x - 24) / 10.5) ** 2 + ((y - 22) / 12) ** 2 > 1;
    s.ball(24, 20, 17, 20, cloth, { clip: (x, y) => r(x, y) && y < 40 });
  }
  if (look.hat === 'helm') s.ball(24, 14, 13.5, 13, STEEL, { clip: (_, y) => y < 15 }).rect(11, 14, 26, 2, trim[3]);
  s.outline();
  if (ghost) s.fade(200);
  return s.canvas();
}

export type Pose = 'idle' | 'idle2' | 'attack' | 'cast' | 'hurt';
export const HERO_W = 48;
export const HERO_H = 48;

const FANTASY: Record<
  ClassId,
  {
    torso: 'plate' | 'robe' | 'leather';
    weapon: 'sword' | 'staff' | 'dagger' | 'bow' | 'lance' | 'lute' | 'great';
    cape?: boolean;
  }
> = {
  warrior: { torso: 'plate', weapon: 'sword' },
  mage: { torso: 'robe', weapon: 'staff' },
  rogue: { torso: 'leather', weapon: 'dagger', cape: true },
  paladin: { torso: 'plate', weapon: 'sword', cape: true },
  ranger: { torso: 'leather', weapon: 'bow', cape: true },
  summoner: { torso: 'robe', weapon: 'staff', cape: true },
  bard: { torso: 'leather', weapon: 'lute' },
  darkKnight: { torso: 'plate', weapon: 'great', cape: true },
  dragoon: { torso: 'plate', weapon: 'lance' },
  sage: { torso: 'robe', weapon: 'staff' },
};

/** Battle figure facing left. The outfit follows the class; colours, hair and face follow the person. */
export function battler(look: Look, cls: ClassId, pose: Pose): HTMLCanvasElement {
  const s = new Sculpt(HERO_W, HERO_H);
  const f = FANTASY[cls];
  const cloth = CLOTH[look.color];
  const trim = CLOTH[look.trim];
  const hair = HAIR[look.hairColor];
  const skin = SKIN[look.skin];
  const lean = pose === 'attack' ? -5 : pose === 'hurt' ? 4 : 0;
  const dip = pose === 'idle2' ? 1 : 0;
  const cx = 26 + lean;
  const top = 6 + dip + (pose === 'hurt' ? 2 : 0);
  const metal: Ramp = cls === 'darkKnight' ? CLOTH[7] : STEEL;

  // Hands: [front, back]
  const hand: [number, number] =
    pose === 'attack'
      ? [cx - 13, top + 19]
      : pose === 'cast'
        ? [cx - 8, top + 6]
        : pose === 'hurt'
          ? [cx - 4, top + 26]
          : [cx - 9, top + 23];
  if (f.cape)
    s.poly(
      [
        [cx + 2, top + 15],
        [cx + 9, top + 17],
        [cx + 14, 42 + (pose === 'attack' ? -5 : 0)],
        [cx + 4, 43],
      ],
      trim,
      0.5,
      0.1,
    );
  // Legs
  const fx = pose === 'attack' ? 6 : 3;
  s.limb(cx + 2, top + 27, cx + fx + 1, 43, 3.4, 2.4, f.torso === 'plate' ? metal : cloth, -0.18);
  s.limb(cx - 2, top + 27, cx - fx - 1, 43, 3.4, 2.4, f.torso === 'plate' ? metal : cloth);
  s.limb(cx - fx - 3, 44, cx - fx + 1, 44, 2, 2, WOOD).limb(cx + fx - 1, 44, cx + fx + 3, 44, 2, 2, WOOD, -0.2);
  // Back arm
  s.limb(cx + 5, top + 17, cx + 7, top + 24, 2.6, 2.1, cloth, -0.2).ball(cx + 7, top + 25, 2, 2, skin);
  // Torso
  if (f.torso === 'robe') {
    s.poly(
      [
        [cx - 6, top + 14],
        [cx + 6, top + 14],
        [cx + 9, 44],
        [cx - 9, 44],
      ],
      cloth,
      0.8,
      0.15,
    );
    s.rect(cx - 9, 42, 19, 2, trim[3]).poly(
      [
        [cx - 6, top + 14],
        [cx - 1, top + 14],
        [cx - 4, 43],
        [cx - 7, 43],
      ],
      trim,
      0.9,
      0.6,
    );
    s.rect(cx - 7, top + 23, 14, 2, trim[2]);
  } else {
    s.limb(cx, top + 17, cx, top + 25, 7, 5.6, f.torso === 'plate' ? metal : cloth);
    s.poly(
      [
        [cx - 6, top + 25],
        [cx + 6, top + 25],
        [cx + 7, top + 31],
        [cx - 7, top + 31],
      ],
      cloth,
      0.75,
      0.2,
    ).rect(cx - 6, top + 24, 12, 2, trim[3]);
    if (f.torso === 'plate')
      s.ball(cx - 6, top + 15, 4.2, 3.6, metal)
        .ball(cx + 6, top + 15, 3.8, 3.4, metal, { bias: -0.2 })
        .rect(cx - 2, top + 15, 2, 8, trim[3]);
    else s.line(cx - 5, top + 13, cx + 5, top + 23, trim[3]).line(cx - 5, top + 14, cx + 5, top + 24, trim[1]);
  }
  // Weapon, held by the front hand
  const [hx, hy] = hand;
  const up = pose === 'cast';
  switch (f.weapon) {
    case 'sword':
    case 'great': {
      const L = f.weapon === 'great' ? 20 : 15;
      const [tx, ty] =
        pose === 'attack' ? [hx - L * 0.6, hy + 4] : up ? [hx - 2, hy - L * 0.4] : [hx - L * 0.55, hy - L * 0.8];
      s.limb(hx, hy, tx, ty, f.weapon === 'great' ? 2.2 : 1.5, 1, f.weapon === 'great' ? CLOTH[7] : STEEL, 0.15).ball(
        hx,
        hy,
        2.4,
        1.6,
        GOLD,
      );
      break;
    }
    case 'dagger':
      s.limb(hx, hy, hx - 7, hy - (pose === 'attack' ? 0 : 5), 1.4, 0.8, STEEL, 0.15);
      break;
    case 'staff': {
      const t = up ? hy - 6 : hy - 15;
      const lx = pose === 'attack' ? -7 : -2;
      s.limb(hx + 1, Math.min(43, hy + 13), hx + lx, Math.max(3, t), 1.2, 1.2, WOOD).ball(
        hx + lx,
        Math.max(4, t - 1),
        3,
        3,
        CLOTH[look.trim === 4 ? 4 : 6],
        { bias: 0.25 },
      );
      break;
    }
    case 'bow':
      for (let a = -1.15; a <= 1.15; a += 0.05) s.rect(hx + 3 - Math.cos(a) * 8, hy + Math.sin(a) * 12, 2, 1, WOOD[3]);
      s.line(hx + 1, hy - 11, hx + 1 + (pose === 'attack' ? 6 : 0), hy, PAPERLINE).line(
        hx + 1 + (pose === 'attack' ? 6 : 0),
        hy,
        hx + 1,
        hy + 11,
        PAPERLINE,
      );
      break;
    case 'lance': {
      const [a, b] = pose === 'attack' ? [6, -14] : [7, -7];
      s.limb(hx + a, hy + (pose === 'attack' ? -3 : 14), hx + b, hy + (pose === 'attack' ? 3 : -16), 1.1, 1.1, WOOD);
      s.limb(
        hx + b,
        hy + (pose === 'attack' ? 3 : -16),
        hx + b - (pose === 'attack' ? 6 : 2),
        hy + (pose === 'attack' ? 5 : -21),
        2,
        0.6,
        STEEL,
        0.15,
      );
      break;
    }
    case 'lute':
      s.ball(hx + 4, hy + 1, 5, 4, WOOD)
        .limb(hx, hy - 1, hx - 8, hy - 7, 1.1, 1.1, WOOD)
        .ball(hx + 4, hy + 1, 1.5, 1.2, HAIR[0]);
  }
  // Front arm over the weapon
  s.limb(cx - 5, top + 17, hx, hy, 2.7, 2.1, f.torso === 'plate' ? metal : cloth, 0.05).ball(hx, hy, 2.2, 2.2, skin);
  // Head, three-quarter view facing left
  const y = top + 6;
  if (look.hair === 'long') s.limb(cx + 4, y, cx + 6, y + 14, 5, 3, hair, -0.15);
  if (look.hair === 'braids') s.limb(cx + 5, y + 2, cx + 7, y + 16, 2.6, 1.8, hair).rect(cx + 6, y + 15, 3, 2, trim[3]);
  s.ball(cx - 0.5, y, 7, 7.2, skin, { bias: 0.14 });
  if (look.hair !== 'bald') {
    s.ball(cx + 1, y - 2, 7.8, 7.2, hair, { clip: (x, py) => py < y - 1 || x > cx + 2 });
    s.poly(
      [
        [cx - 7, y - 4],
        [cx - 1, y - 5],
        [cx - 5, y + 1],
      ],
      hair,
      0.8,
      0.5,
    );
    if (look.hair === 'bun') s.ball(cx + 5, y - 8, 3.4, 3, hair);
    if (look.hair === 'spiky')
      for (const [ox, oy] of [
        [-5, -9],
        [0, -11],
        [5, -10],
        [9, -6],
      ])
        s.poly(
          [
            [cx + ox - 3, y - 4],
            [cx + ox + 3, y - 4],
            [cx + ox + 1, y + oy],
          ],
          hair,
          0.8,
          0.4,
        );
    if (look.hair === 'bob') s.limb(cx + 3, y, cx + 4, y + 5, 4.6, 4, hair, -0.1);
  }
  s.rect(cx - 5, y + 1, 1, 3, INK)
    .rect(cx - 1, y + 1, 1, 3, INK)
    .rect(cx - 4, y + 5, 2, 1, skin[1]);
  if (look.beard) s.ball(cx - 2, y + 6, 4.5, 2.4, hair);
  if (look.glasses)
    s.rect(cx - 6, y, 8, 1, STEEL[1])
      .dot(cx - 4, y + 1, STEEL[4])
      .dot(cx, y + 1, STEEL[4]);
  if (cls === 'mage' || look.hat === 'hood')
    s.poly(
      [
        [cx - 9, y - 3],
        [cx + 9, y - 4],
        [cx + 8, y - 15],
        [cx + 1, y - 9],
      ],
      cloth,
      0.8,
      0.3,
    ).rect(cx - 9, y - 4, 19, 2, trim[3]);
  if (cls === 'dragoon' || cls === 'darkKnight')
    s.ball(cx + 0.5, y - 2, 8, 6.6, metal, { clip: (_, py) => py < y }).poly(
      [
        [cx + 4, y - 5],
        [cx + 7, y - 5],
        [cx + 13, y - 13],
      ],
      trim,
      0.8,
      0.4,
    );
  if (cls === 'warrior')
    s.rect(cx - 7, y - 3, 15, 2, trim[3]).poly(
      [
        [cx + 7, y - 3],
        [cx + 13, y],
        [cx + 7, y],
      ],
      trim,
      0.7,
      0.3,
    );
  return s.outline().canvas();
}
const PAPERLINE = '#e8e2d2';
