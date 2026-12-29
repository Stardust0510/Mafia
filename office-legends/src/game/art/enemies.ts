import { CLOTH, EMBER, FUR, GOLD, HAIR, ICE, INK, PAPER, RUIN, SLIME, STEEL, STONE, VOID, WOOD } from './palette';
import { hash, Sculpt } from './sculpt';

type Painter = () => Sculpt;

/** Every enemy is an original design built from lit solids. All face right, toward the party. */
export const ENEMY_ART: Record<string, Painter> = {
  goblin() {
    const s = new Sculpt(56, 56);
    s.limb(22, 40, 20, 51, 3.5, 3, SLIME, -0.1).limb(32, 40, 34, 51, 3.5, 3, SLIME, -0.2);
    s.ball(27, 36, 11, 10, SLIME);
    s.poly(
      [
        [17, 30],
        [37, 30],
        [39, 44],
        [30, 41],
        [24, 45],
        [15, 42],
      ],
      PAPER,
      0.9,
      0.4,
    );
    for (let i = 0; i < 4; i++) s.rect(20, 33 + i * 3, 14 - (i % 2) * 4, 1, '#8a7a94');
    s.limb(17, 33, 9, 42, 3, 2.4, SLIME).ball(8, 43, 3, 3, SLIME);
    s.limb(37, 33, 46, 27, 3, 2.4, SLIME).limb(46, 32, 50, 14, 1.2, 0.8, STEEL).rect(44, 28, 6, 2, GOLD[2]);
    s.poly(
      [
        [16, 20],
        [2, 11],
        [17, 27],
      ],
      SLIME,
      0.7,
      0.4,
    ).poly(
      [
        [38, 20],
        [52, 9],
        [37, 27],
      ],
      SLIME,
      0.5,
      0.2,
    );
    s.ball(27, 21, 12, 10, SLIME, { bias: 0.05 });
    s.ball(23, 20, 3.4, 3.6, GOLD, { bias: 0.3 })
      .ball(33, 20, 3.4, 3.6, GOLD, { bias: 0.3 })
      .rect(24, 19, 2, 3, INK)
      .rect(34, 19, 2, 3, INK);
    s.rect(21, 27, 14, 2, INK)
      .dot(23, 27, '#fff')
      .dot(27, 27, '#fff')
      .dot(31, 27, '#fff')
      .dot(25, 28, '#fff')
      .dot(33, 28, '#fff');
    s.poly(
      [
        [14, 14],
        [40, 12],
        [38, 4],
        [30, 5],
        [29, 2],
        [17, 5],
      ],
      WOOD,
      0.95,
      0.5,
    ).rect(18, 8, 10, 3, PAPER[3]);
    return s.outline();
  },
  wisp() {
    const s = new Sculpt(56, 56);
    for (let i = 0; i < 9; i++)
      s.ball(28 + Math.sin(i * 1.1) * (3 + i * 0.7), 24 + i * 3.4, 10 - i, 5 - i * 0.35, VOID, { bias: 0.08 });
    s.ball(28, 20, 13, 13, VOID, { bias: 0.1 });
    s.poly(
      [
        [17, 14],
        [21, 2],
        [26, 11],
      ],
      VOID,
      0.6,
      0.3,
    ).poly(
      [
        [27, 10],
        [34, 0],
        [38, 14],
      ],
      VOID,
      0.5,
      0.2,
    );
    s.ball(24, 20, 3.4, 4.4, CLOTH[5], { bias: 0.2 })
      .ball(34, 20, 3.4, 4.4, CLOTH[5], { bias: 0.2 })
      .rect(25, 20, 2, 3, INK)
      .rect(35, 20, 2, 3, INK);
    for (const [x, y] of [
      [8, 30],
      [12, 14],
      [46, 26],
      [44, 8],
      [50, 40],
      [6, 44],
    ])
      s.ball(x, y, 2.2, 2.6, VOID, { bias: 0.25 });
    s.line(18, 30, 24, 32, PAPER[2]).line(27, 32, 33, 33, PAPER[2]).line(21, 36, 28, 37, PAPER[1]);
    return s.outline('#0a0612');
  },
  slime() {
    const s = new Sculpt(64, 56);
    s.ball(32, 36, 27, 17, SLIME).ball(31, 28, 19, 17, SLIME, { bias: 0.06 });
    for (let x = 12; x < 54; x += 7) for (let y = 16; y < 50; y++) if (s.filled(x, y) && y % 2) s.dot(x, y, SLIME[1]);
    for (let y = 18; y < 50; y += 6) for (let x = 6; x < 60; x++) if (s.filled(x, y) && x % 2) s.dot(x, y, SLIME[1]);
    s.rect(20, 31, 6, 5, GOLD[3]).rect(41, 37, 6, 5, EMBER[2]).rect(13, 43, 6, 5, ICE[3]);
    s.ball(27, 26, 4, 5, CLOTH[5], { bias: 0.25 })
      .ball(40, 26, 4, 5, CLOTH[5], { bias: 0.25 })
      .rect(28, 25, 2, 4, INK)
      .rect(41, 25, 2, 4, INK);
    s.poly(
      [
        [29, 34],
        [41, 34],
        [38, 40],
        [32, 40],
      ],
      HAIR[0],
      0.3,
      0,
    ).ball(22, 18, 4, 2.4, SLIME, { bias: 0.6 });
    return s.outline('#062420');
  },
  mimic() {
    const s = new Sculpt(72, 60);
    s.poly(
      [
        [10, 34],
        [62, 34],
        [60, 55],
        [12, 55],
      ],
      WOOD,
      0.75,
      0.3,
    );
    s.poly(
      [
        [8, 26],
        [12, 8],
        [58, 4],
        [65, 22],
      ],
      WOOD,
      0.9,
      0.4,
    );
    s.poly(
      [
        [11, 26],
        [64, 22],
        [61, 35],
        [11, 35],
      ],
      EMBER,
      0.15,
      0,
    );
    for (let i = 0; i < 8; i++) {
      s.poly(
        [
          [11 + i * 6.6, 25.5 - i * 0.4],
          [17 + i * 6.6, 25 - i * 0.4],
          [14 + i * 6.6, 32],
        ],
        PAPER,
        1,
        0.7,
      );
      s.poly(
        [
          [11 + i * 6.3, 36],
          [17 + i * 6.3, 36],
          [14 + i * 6.3, 29],
        ],
        PAPER,
        0.9,
        0.5,
      );
    }
    s.poly(
      [
        [34, 34],
        [46, 34],
        [53, 47],
        [43, 50],
        [36, 42],
      ],
      EMBER,
      0.7,
      0.4,
    );
    s.box(9, 34, 54, 3, GOLD, 2)
      .box(16, 36, 4, 19, GOLD, 2)
      .box(52, 36, 4, 19, GOLD, 2)
      .line(18, 8, 19, 25, GOLD[2])
      .line(53, 5, 57, 22, GOLD[2]);
    s.ball(28, 15, 4.5, 4.5, GOLD, { bias: 0.3 })
      .ball(45, 13, 4.5, 4.5, GOLD, { bias: 0.3 })
      .rect(29, 13, 2, 5, INK)
      .rect(46, 11, 2, 5, INK);
    s.poly(
      [
        [22, 40],
        [36, 38],
        [38, 50],
        [24, 52],
      ],
      PAPER,
      0.95,
      0.6,
    );
    s.line(26, 43, 34, 42, EMBER[1]).line(26, 46, 34, 45, EMBER[1]).line(27, 49, 31, 48, EMBER[1]);
    return s.outline();
  },
  wolf() {
    const s = new Sculpt(80, 56);
    s.limb(16, 28, 3, 40, 4.5, 1.5, FUR);
    s.limb(23, 32, 18, 42, 5, 3, FUR, -0.15)
      .limb(18, 42, 21, 52, 2.6, 1.8, FUR, -0.15)
      .limb(47, 33, 50, 52, 4, 2, FUR, -0.2);
    s.limb(22, 27, 48, 25, 9, 11, FUR);
    s.limb(28, 33, 25, 43, 5, 3, FUR).limb(25, 43, 28, 52, 2.6, 1.8, FUR).limb(53, 33, 57, 52, 4.4, 2, FUR);
    s.limb(50, 22, 60, 17, 9.5, 7, FUR, 0.05).ball(63, 17, 7.5, 6.5, FUR).limb(66, 19, 75, 22, 4, 2.4, FUR, 0.05);
    s.poly(
      [
        [57, 12],
        [57, 1],
        [63, 10],
      ],
      FUR,
      0.6,
      0.2,
    ).poly(
      [
        [64, 11],
        [67, 2],
        [69, 13],
      ],
      FUR,
      0.8,
      0.4,
    );
    for (let i = 0; i < 16; i++) s.line(24 + i * 2, 18 - (i % 3), 27 + i * 2, 21, FUR[(i % 2) + 3]);
    s.rect(65, 15, 3, 2, '#ffd23f')
      .dot(66, 15, INK)
      .ball(76, 20, 1.6, 1.5, HAIR[0])
      .line(66, 25, 75, 25, INK)
      .dot(70, 25, '#fff')
      .dot(73, 25, '#fff')
      .dot(68, 25, '#fff');
    return s.outline();
  },
  wraith() {
    const s = new Sculpt(64, 72);
    s.poly(
      [
        [18, 26],
        [46, 26],
        [54, 52],
        [48, 70],
        [42, 58],
        [36, 71],
        [29, 59],
        [22, 70],
        [17, 57],
        [9, 66],
        [11, 46],
      ],
      ICE,
      0.6,
      0.05,
      'y',
    );
    s.limb(20, 32, 7, 44, 4, 2, ICE, -0.05).limb(44, 32, 58, 40, 4, 2, ICE);
    for (const [x, y] of [
      [4, 47],
      [7, 50],
      [11, 49],
    ])
      s.limb(7, 44, x, y, 1.4, 0.7, ICE);
    for (const [x, y] of [
      [62, 42],
      [61, 46],
      [57, 46],
    ])
      s.limb(58, 40, x, y, 1.4, 0.7, ICE, 0.1);
    s.ball(32, 20, 13, 15, ICE).ball(34, 22, 8.5, 10, VOID, { bias: -0.1 });
    s.ball(31, 21, 1.8, 2.6, ICE, { bias: 0.7 }).ball(38, 21, 1.8, 2.6, ICE, { bias: 0.7 });
    for (let i = 0; i < 26; i++) {
      const x = 14 + hash(i, 1) * 36,
        y = 32 + hash(i, 2) * 30;
      if (s.filled(x | 0, y | 0)) s.line(x, y, x + 3, y, ICE[4]);
    }
    s.limb(20, 12, 10, 20, 2.4, 1, CLOTH[3]).limb(43, 14, 52, 24, 2.2, 1, CLOTH[3]);
    return s.outline('#0d1f38');
  },
  frost() {
    const s = new Sculpt(64, 72);
    for (const [x, y, a, b] of [
      [32, 2, 24, 40],
      [18, 12, 12, 40],
      [46, 10, 42, 40],
      [7, 24, 5, 44],
      [57, 22, 51, 44],
    ])
      s.poly(
        [
          [x, y],
          [a + 9, b],
          [a, b],
        ],
        ICE,
        0.95,
        0.4,
      );
    s.poly(
      [
        [13, 34],
        [51, 34],
        [46, 56],
        [38, 70],
        [32, 60],
        [25, 70],
        [17, 55],
      ],
      ICE,
      0.85,
      0.2,
    );
    s.poly(
      [
        [20, 30],
        [44, 30],
        [41, 50],
        [32, 56],
        [23, 50],
      ],
      ICE,
      1,
      0.55,
    );
    s.poly(
      [
        [24, 37],
        [31, 40],
        [25, 43],
      ],
      HAIR[0],
      0.2,
      0,
    )
      .poly(
        [
          [41, 37],
          [34, 40],
          [40, 43],
        ],
        HAIR[0],
        0.2,
        0,
      )
      .dot(27, 40, '#e8fbff')
      .dot(38, 40, '#e8fbff');
    s.poly(
      [
        [27, 47],
        [38, 47],
        [32, 51],
      ],
      HAIR[0],
      0.2,
      0,
    );
    s.limb(13, 38, 4, 54, 3.4, 1.2, ICE).limb(51, 38, 60, 52, 3.4, 1.2, ICE, -0.1);
    s.line(32, 4, 30, 28, ICE[4]).line(18, 14, 17, 32, ICE[4]).line(46, 12, 46, 32, ICE[3]);
    return s.outline('#122c4c');
  },
  knight() {
    const s = new Sculpt(72, 76);
    s.poly(
      [
        [20, 28],
        [40, 26],
        [36, 66],
        [26, 60],
        [18, 70],
        [10, 60],
      ],
      CLOTH[2],
      0.35,
      0.05,
    );
    s.limb(29, 48, 25, 68, 5, 3.4, RUIN, -0.1)
      .limb(39, 48, 43, 68, 5, 3.4, RUIN)
      .limb(23, 71, 28, 71, 2.6, 2.6, RUIN)
      .limb(42, 71, 48, 71, 2.6, 2.6, RUIN);
    s.limb(34, 32, 34, 44, 11, 8, RUIN)
      .poly(
        [
          [25, 44],
          [44, 44],
          [47, 56],
          [38, 52],
          [30, 57],
          [22, 54],
        ],
        CLOTH[2],
        0.6,
        0.2,
      )
      .rect(25, 43, 19, 3, GOLD[2]);
    s.rect(33, 28, 2, 14, GOLD[2]).rect(28, 33, 12, 2, GOLD[2]);
    s.ball(23, 28, 6.5, 6, RUIN).ball(46, 28, 6.5, 6, RUIN, { bias: -0.05 });
    s.limb(23, 30, 17, 42, 3.6, 3, RUIN).ball(15, 44, 9, 11, WOOD).ball(15, 44, 4, 4.6, GOLD);
    s.limb(47, 30, 55, 40, 3.6, 3, RUIN).limb(56, 45, 61, 8, 2.2, 1.6, STEEL).limb(52, 38, 60, 40, 1.6, 1.6, GOLD);
    s.ball(35, 16, 9, 10, RUIN)
      .poly(
        [
          [26, 12],
          [44, 12],
          [40, 0],
          [35, -4],
          [30, 0],
        ],
        RUIN,
        0.9,
        0.4,
      )
      .rect(27, 11, 17, 2, GOLD[2]);
    s.rect(33, 16, 11, 3, INK)
      .rect(36, 16, 2, 2, '#ff6b4a')
      .rect(41, 16, 2, 2, '#ff6b4a')
      .limb(35, 0, 24, 8, 2.4, 1, CLOTH[2]);
    return s.outline();
  },
  scribe() {
    const s = new Sculpt(64, 72);
    s.poly(
      [
        [20, 24],
        [44, 24],
        [52, 69],
        [12, 69],
      ],
      CLOTH[7],
      0.65,
      0.1,
    ).poly(
      [
        [29, 24],
        [38, 24],
        [40, 69],
        [27, 69],
      ],
      PAPER,
      0.8,
      0.35,
    );
    for (let i = 0; i < 9; i++) s.rect(30, 30 + i * 4, 4 + ((i * 3) % 5), 1, VOID[1]);
    s.limb(21, 30, 11, 44, 4.6, 4, CLOTH[7])
      .ball(11, 46, 2.6, 2.6, FUR)
      .limb(43, 30, 54, 34, 4.6, 4, CLOTH[7])
      .ball(55, 33, 2.6, 2.6, FUR);
    s.limb(54, 40, 59, 12, 1.1, 1.8, PAPER, 0.2)
      .poly(
        [
          [57, 24],
          [63, 6],
          [59, 4],
          [55, 18],
        ],
        PAPER,
        1,
        0.5,
      )
      .dot(54, 42, INK);
    s.poly(
      [
        [2, 44],
        [18, 41],
        [20, 54],
        [4, 57],
      ],
      WOOD,
      0.6,
      0.3,
    ).poly(
      [
        [4, 45],
        [17, 43],
        [18, 52],
        [5, 54],
      ],
      PAPER,
      0.95,
      0.6,
    );
    s.ball(32, 17, 12.5, 14, CLOTH[7])
      .ball(35, 19, 8, 9.5, HAIR[0])
      .ball(33, 18, 1.9, 1.9, EMBER, { bias: 0.4 })
      .ball(40, 18, 1.9, 1.9, EMBER, { bias: 0.4 });
    for (const [x, y] of [
      [8, 24],
      [15, 12],
      [54, 52],
      [6, 34],
    ])
      s.rect(x, y, 4, 1, VOID[4]).rect(x + 1, y + 2, 3, 1, VOID[4]);
    return s.outline();
  },
  golem() {
    const s = new Sculpt(88, 84);
    s.limb(33, 56, 30, 76, 8, 8, STONE, -0.08).limb(54, 56, 57, 76, 8, 8, STONE, -0.12);
    s.limb(22, 36, 11, 60, 8, 9, STONE).ball(10, 66, 9.5, 9, STONE);
    s.ball(43, 42, 24, 21, STONE).ball(43, 56, 16, 10, STONE, { bias: -0.12 });
    s.limb(66, 34, 77, 22, 8, 8, STONE).ball(78, 14, 10.5, 10, STONE);
    s.ball(48, 18, 12, 10.5, STONE, { bias: 0.04 })
      .rect(43, 17, 17, 4, INK)
      .rect(46, 17, 4, 3, '#7fe8ff')
      .rect(54, 17, 4, 3, '#7fe8ff');
    for (const [a, b, c, d] of [
      [34, 32, 44, 44],
      [44, 44, 38, 56],
      [44, 44, 56, 47],
      [56, 47, 60, 38],
    ])
      s.line(a, b, c, d, '#7fe8ff').line(a, b + 1, c, d + 1, '#2f7fa8');
    for (let i = 0; i < 70; i++) {
      const x = (hash(i, 3) * 80) | 0,
        y = (hash(i, 4) * 40) | 0;
      if (s.filled(x, y) && !s.filled(x, y - 3)) s.rect(x, y, 3, 2, CLOTH[3][2 + (i % 2)]);
    }
    s.line(20, 52, 25, 60, STONE[0]).line(70, 28, 76, 30, STONE[0]).line(28, 66, 34, 70, STONE[0]);
    return s.outline();
  },
  shade() {
    const s = new Sculpt(72, 64);
    s.poly(
      [
        [36, 4],
        [56, 14],
        [70, 46],
        [60, 42],
        [56, 58],
        [46, 48],
        [38, 63],
        [30, 48],
        [18, 60],
        [14, 42],
        [2, 48],
        [16, 16],
      ],
      VOID,
      0.55,
      0,
      'y',
    );
    s.ball(37, 22, 16, 16, VOID, { bias: 0.05 })
      .poly(
        [
          [22, 14],
          [14, 0],
          [31, 9],
        ],
        VOID,
        0.5,
        0.2,
      )
      .poly(
        [
          [44, 8],
          [60, 0],
          [53, 16],
        ],
        VOID,
        0.5,
        0.2,
      );
    s.poly(
      [
        [27, 20],
        [36, 25],
        [28, 27],
      ],
      EMBER,
      1,
      0.6,
    ).poly(
      [
        [52, 19],
        [42, 25],
        [51, 27],
      ],
      EMBER,
      1,
      0.6,
    );
    s.poly(
      [
        [27, 32],
        [51, 32],
        [45, 40],
        [33, 40],
      ],
      EMBER,
      0.35,
      0.1,
    );
    for (let i = 0; i < 6; i++)
      s.poly(
        [
          [28 + i * 4, 32],
          [31 + i * 4, 32],
          [29.5 + i * 4, 36],
        ],
        PAPER,
        1,
        0.8,
      );
    s.limb(14, 34, 5, 58, 2.6, 0.8, VOID, 0.15).limb(60, 34, 68, 58, 2.6, 0.8, VOID, 0.15);
    return s.outline('#05030b');
  },
  printer() {
    const s = new Sculpt(96, 88);
    s.limb(28, 66, 24, 80, 7, 7, STEEL, -0.1).limb(66, 66, 70, 80, 7, 7, STEEL, -0.15);
    s.box(14, 34, 66, 36, CLOTH[5], 2)
      .poly(
        [
          [10, 34],
          [18, 20],
          [76, 20],
          [84, 34],
        ],
        CLOTH[5],
        0.95,
        0.6,
      )
      .box(18, 38, 58, 12, STEEL, 1);
    for (let i = 0; i < 9; i++)
      s.poly(
        [
          [19 + i * 6.3, 38],
          [25 + i * 6.3, 38],
          [22 + i * 6.3, 44],
        ],
        PAPER,
        1,
        0.8,
      ).poly(
        [
          [19 + i * 6.3, 50],
          [25 + i * 6.3, 50],
          [22 + i * 6.3, 44],
        ],
        PAPER,
        0.8,
        0.6,
      );
    s.poly(
      [
        [34, 48],
        [60, 48],
        [66, 68],
        [40, 74],
      ],
      PAPER,
      0.95,
      0.7,
    );
    for (let i = 0; i < 4; i++) s.line(42 + i, 53 + i * 4, 56 + i * 2, 52 + i * 4, '#7a6a86');
    s.ball(34, 27, 6, 5, EMBER, { bias: 0.3 })
      .ball(60, 27, 6, 5, EMBER, { bias: 0.3 })
      .rect(35, 25, 2, 5, INK)
      .rect(61, 25, 2, 5, INK)
      .line(26, 20, 40, 24, INK)
      .line(68, 20, 54, 24, INK);
    s.limb(14, 44, 4, 60, 5.5, 5, STEEL)
      .box(-2, 58, 14, 14, CLOTH[5], 2)
      .limb(80, 44, 90, 56, 5.5, 5, STEEL)
      .box(82, 54, 14, 14, CLOTH[5], 2);
    s.rect(66, 62, 3, 3, '#7dff8a')
      .rect(71, 62, 3, 3, '#ff4e4e')
      .limb(47, 20, 52, 4, 1.4, 1.4, STEEL)
      .limb(52, 4, 70, 6, 1.6, 1.2, HAIR[0]);
    s.poly(
      [
        [28, 20],
        [44, 20],
        [48, 3],
        [30, 5],
      ],
      PAPER,
      1,
      0.8,
    );
    return s.outline();
  },
  registrar() {
    const s = new Sculpt(96, 104);
    s.poly(
      [
        [32, 32],
        [64, 32],
        [80, 100],
        [66, 94],
        [58, 102],
        [48, 94],
        [38, 102],
        [30, 94],
        [16, 100],
      ],
      HAIR[0],
      0.7,
      0.1,
    );
    s.poly(
      [
        [42, 32],
        [54, 32],
        [57, 96],
        [39, 96],
      ],
      PAPER,
      0.85,
      0.5,
    );
    for (let i = 0; i < 12; i++) s.rect(42, 40 + i * 4.4, 5 + ((i * 5) % 8), 1, i % 3 ? '#7a6a86' : INK);
    for (let i = 0; i < 12; i += 3) s.rect(41, 40 + i * 4.4, 14, 1, EMBER[1]);
    s.limb(34, 38, 16, 54, 6, 4.4, HAIR[0], 0.05)
      .ball(14, 57, 4, 4.4, PAPER)
      .limb(62, 38, 80, 46, 6, 4.4, HAIR[0])
      .ball(83, 46, 4, 4.4, PAPER);
    s.poly(
      [
        [2, 54],
        [25, 50],
        [28, 68],
        [5, 73],
      ],
      WOOD,
      0.5,
      0.2,
    ).poly(
      [
        [5, 56],
        [24, 53],
        [26, 66],
        [7, 70],
      ],
      PAPER,
      0.95,
      0.6,
    );
    s.limb(82, 58, 88, 12, 1.4, 2, STEEL, 0.1)
      .poly(
        [
          [85, 30],
          [95, 6],
          [89, 2],
          [83, 22],
        ],
        PAPER,
        1,
        0.4,
      )
      .ball(82, 60, 1.6, 2.6, HAIR[0]);
    s.poly(
      [
        [34, 30],
        [62, 30],
        [56, 38],
        [48, 34],
        [40, 38],
      ],
      PAPER,
      1,
      0.6,
    );
    s.ball(48, 18, 13, 15, PAPER, { bias: 0.12 }).rect(38, 18, 21, 2, INK);
    s.poly(
      [
        [33, 12],
        [63, 12],
        [60, 4],
        [36, 4],
      ],
      HAIR[0],
      0.6,
      0.2,
    )
      .rect(29, 11, 38, 3, HAIR[0][1])
      .rect(36, 9, 24, 2, GOLD[2]);
    for (const [x, y] of [
      [14, 30],
      [20, 20],
      [74, 74],
      [80, 84],
      [10, 82],
      [72, 18],
      [6, 42],
    ])
      s.poly(
        [
          [x, y],
          [x + 7, y - 2],
          [x + 8, y + 5],
          [x + 1, y + 7],
        ],
        PAPER,
        1,
        0.6,
      );
    return s.outline();
  },
  sentinel() {
    const s = new Sculpt(128, 128);
    const B = CLOTH[2];
    s.poly(
      [
        [38, 48],
        [82, 44],
        [96, 118],
        [80, 108],
        [66, 120],
        [52, 108],
        [32, 120],
        [22, 104],
      ],
      B,
      0.4,
      0.05,
    );
    s.limb(52, 84, 46, 112, 9, 7, RUIN, -0.06)
      .limb(70, 84, 78, 112, 9, 7, RUIN)
      .limb(40, 120, 52, 120, 5, 5, RUIN)
      .limb(74, 120, 88, 120, 5, 5, RUIN);
    s.box(43, 100, 9, 3, GOLD, 2).box(73, 100, 9, 3, GOLD, 2);
    s.limb(61, 52, 61, 76, 21, 14, RUIN);
    s.poly(
      [
        [44, 78],
        [80, 78],
        [88, 100],
        [74, 94],
        [62, 104],
        [50, 94],
        [38, 100],
      ],
      RUIN,
      0.75,
      0.2,
    );
    for (let i = 0; i < 5; i++) s.rect(46 + i * 7, 80, 5, 12, RUIN[i % 2 ? 2 : 3]).rect(46 + i * 7, 91, 5, 1, GOLD[2]);
    s.box(43, 75, 37, 5, GOLD, 2).ball(61, 77, 5, 5, GOLD).ball(61, 77, 2.4, 2.4, ICE, { bias: 0.3 });
    s.poly(
      [
        [46, 44],
        [61, 40],
        [76, 44],
        [72, 68],
        [61, 74],
        [50, 68],
      ],
      RUIN,
      0.95,
      0.35,
    );
    for (const [a, b, c, d] of [
      [61, 46, 61, 68],
      [54, 52, 68, 52],
      [55, 60, 67, 60],
    ])
      s.line(a, b, c, d, '#8ff0ff');
    s.ball(37, 44, 13, 11, RUIN).ball(86, 44, 13, 11, RUIN, { bias: -0.05 });
    s.poly(
      [
        [25, 40],
        [37, 28],
        [49, 40],
      ],
      GOLD,
      0.9,
      0.3,
    ).poly(
      [
        [74, 40],
        [86, 28],
        [99, 40],
      ],
      GOLD,
      0.7,
      0.2,
    );
    s.limb(35, 50, 26, 72, 6.5, 5.5, RUIN)
      .ball(26, 76, 5.4, 5.4, RUIN)
      .limb(88, 50, 100, 66, 6.5, 5.5, RUIN)
      .ball(101, 69, 5.4, 5.4, RUIN);
    // Glaive
    s.limb(98, 124, 106, 26, 2, 2, WOOD)
      .poly(
        [
          [102, 32],
          [110, 32],
          [122, 14],
          [114, 0],
          [104, 10],
        ],
        STEEL,
        0.95,
        0.35,
      )
      .line(108, 28, 114, 8, '#8ff0ff')
      .box(101, 31, 10, 4, GOLD, 2);
    s.limb(104, 38, 96, 48, 1.6, 0.8, B).limb(105, 38, 112, 50, 1.6, 0.8, B);
    // Helm
    s.ball(62, 24, 13, 14, RUIN)
      .poly(
        [
          [49, 18],
          [75, 18],
          [69, 4],
          [62, -6],
          [55, 4],
        ],
        RUIN,
        0.95,
        0.4,
      )
      .box(48, 16, 28, 4, GOLD, 2);
    s.poly(
      [
        [48, 20],
        [40, 34],
        [50, 36],
      ],
      RUIN,
      0.7,
      0.4,
    ).poly(
      [
        [76, 20],
        [84, 34],
        [74, 36],
      ],
      RUIN,
      0.4,
      0.2,
    );
    s.rect(57, 23, 17, 4, INK).rect(60, 23, 4, 3, '#fff2a8').rect(68, 23, 4, 3, '#fff2a8').rect(64, 27, 2, 9, INK);
    s.limb(62, 1, 42, 10, 3.6, 1, B).limb(42, 10, 34, 24, 2, 0.8, B);
    return s.outline();
  },
};

export const enemyArt = (id: string): HTMLCanvasElement => (ENEMY_ART[id] ?? ENEMY_ART.goblin)().canvas();
