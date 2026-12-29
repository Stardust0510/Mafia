import type { MapDef, PropDef, Step } from '../../core/types';

const one = (kind: string, spots: [number, number][]): PropDef[] => spots.map(([x, y]) => ({ kind, x, y }));
const look = (...lines: string[]): Step[] => lines.map((narrate) => ({ narrate }));

export const ruin_court: MapDef = {
  id: 'ruin_court',
  name: 'Nomt: The Evening Court',
  theme: 'ruin',
  music: 'ancient',
  outdoors: false,
  dark: 0.18,
  battleBackdrop: 'ruin',
  rows: [
    '##############################',
    '##############::##############',
    '##############::##############',
    '####..........::..........####',
    '##............::............##',
    '#....~~~~.....::.....~~~~....#',
    '#....~~~~.....::.....~~~~....#',
    '#....~~~~.....::.....~~~~....#',
    '#.............::.............#',
    '#:::::::::::::::::::::::::::.#',
    '#.............::.............#',
    '##............::............##',
    '####..........::..........####',
    '########......::......########',
    '##########....::....##########',
    '##############################',
  ],
  props: [
    { kind: 'portal', x: 14, y: 14, w: 2, walkable: true },
    ...one('pillar', [
      [5, 3],
      [10, 3],
      [19, 3],
      [24, 3],
      [11, 7],
      [18, 7],
      [8, 12],
      [21, 12],
    ]),
    ...one('lampStone', [
      [13, 4],
      [16, 4],
      [13, 8],
      [16, 8],
      [13, 12],
      [16, 12],
    ]),
    { kind: 'classStone', x: 3, y: 8, script: [{ run: 'classStone' }] },
    {
      kind: 'tablet',
      x: 26,
      y: 8,
      script: look(
        '“We were a small kingdom. We wrote that down too.”',
        '“The Pen records. The Scales weigh. Neither may close the Book alone.”',
      ),
    },
    { kind: 'whiteTree', x: 12, y: 10 },
    { kind: 'whiteTree', x: 17, y: 10 },
  ],
  npcs: [
    { who: 'keeperEcho', x: 13, y: 6, dir: 'down', script: [{ run: 'keeper' }] },
    {
      who: 'weigherEcho',
      x: 16,
      y: 6,
      dir: 'down',
      script: [{ if: { not: { flag: 'metKeeper' } }, then: [{ run: 'keeper' }], else: [{ run: 'weigher' }] }],
    },
  ],
  exits: [
    {
      x: 14,
      y: 1,
      w: 2,
      to: 'ruin_halls',
      tx: 16,
      ty: 27,
      dir: 'up',
      if: { flag: 'metKeeper' },
      locked: look('Two pale figures stand in the court behind you. It feels rude to walk past them.'),
    },
    { x: 14, y: 14, w: 2, to: 'ub', tx: 29, ty: 69, dir: 'down' },
  ],
  chests: [
    { id: 'courtW', x: 1, y: 10, item: 'oldCoin' },
    { id: 'courtE', x: 28, y: 9, item: 'healingPotion', n: 2 },
  ],
};

// Rune puzzle: the day of Nomt begins at dusk. Clues: the tablet in the hall, the elder's story, the mural.
const ORDER = ['Dusk', 'Night', 'Dawn', 'Noon'];
const rune = (i: number, text: string): Step[] => [
  {
    if: { flag: 'runesDone' },
    then: look('The rune glows, quite content.'),
    else: [
      { narrate: text },
      {
        ask: `Touch the ${ORDER[i]} stone?`,
        options: [
          {
            text: 'Touch it.',
            then: [
              {
                if:
                  i === 0
                    ? { not: { flag: 'rune1' } }
                    : { all: [{ flag: `rune${i}` }, { not: { flag: `rune${i + 1}` } }] },
                then: [
                  { flag: `rune${i + 1}` },
                  { fx: 'chime' },
                  ...(i === 3
                    ? ([
                        { flag: 'runesDone' },
                        { fx: 'rumble' },
                        {
                          narrate:
                            'Dusk, night, dawn, noon: one whole day of Nomt. To the west, stone grinds aside. The inner gate is open.',
                        },
                      ] as Step[])
                    : ([{ narrate: 'The stone warms, and stays lit.' }] as Step[])),
                ],
                else: [
                  { fx: 'dark' },
                  { flag: 'rune1', to: false },
                  { flag: 'rune2', to: false },
                  { flag: 'rune3', to: false },
                  { fx: 'light' },
                  { narrate: 'The light runs out of every stone. That’s not where the day goes next.' },
                ],
              },
            ],
          },
          { text: 'Leave it.', then: [] },
        ],
      },
    ],
  },
];

export const ruin_halls: MapDef = {
  id: 'ruin_halls',
  name: 'Nomt: Halls of Record',
  theme: 'ruin',
  music: 'dungeon',
  dark: 0.42,
  battleBackdrop: 'ruin',
  rows: [
    '##################################',
    '################::################',
    '############..........############',
    '############..........############',
    '############..........############',
    '################..################',
    '################..################',
    '####..........................####',
    '####..........................####',
    '####..~~~~~~..^^^^^^..~~~~~~..####',
    '####..~~~~~~..^^^^^^..~~~~~~..####',
    '####..........................####',
    '####..........................####',
    '################..################',
    '################..################',
    '#..........####......####........#',
    '#..........####......####........#',
    '#..........####......####........#',
    '#................................#',
    '#................................#',
    '#..........####......####........#',
    '#..........####......####........#',
    '#..........####......####........#',
    '###############......#############',
    '###############......#############',
    '##########..............##########',
    '##########..............##########',
    '##########..............##########',
    '################..################',
  ],
  props: [
    {
      kind: 'gate',
      x: 16,
      y: 14,
      w: 2,
      if: { not: { flag: 'runesDone' } },
      script: look(
        'A stone gate, carved with a sun travelling in a circle. There’s no beginning marked.',
        'Beneath it: “As the day goes, so goes the door.”',
      ),
    },
    {
      kind: 'gate',
      x: 16,
      y: 6,
      w: 2,
      if: { not: { flag: 'throneOpen' } },
      script: [
        {
          if: { item: 'ruinKey' },
          then: [
            { narrate: 'The Keeper’s Key turns like a pen signing a name.' },
            { flag: 'throneOpen' },
            { take: 'ruinKey' },
            { fx: 'rumble' },
          ],
          else: look(
            'A locked gate. The keyhole is narrow and slightly inky.',
            'Beneath it: “What the Weighers hold down, the Keepers may lift.”',
          ),
        },
      ],
    },
    {
      kind: 'tablet',
      x: 11,
      y: 25,
      script: look(
        '“In Nomt the day is born when the first lamp is lit, and it is old by the time the shadows are short.”',
      ),
    },
    { kind: 'tablet', x: 22, y: 25, script: look('“West: the Room of Weights. East: the Room of Hours.”') },
    // West: Room of Weights
    {
      kind: 'lever',
      x: 1,
      y: 22,
      script: [
        {
          ask: 'A worn lever: RETURN TO ORDER.',
          options: [
            { text: 'Pull it (reset the blocks).', then: [{ resetBlocks: true }, { fx: 'rumble' }] },
            { text: 'Leave it.', then: [] },
          ],
        },
      ],
    },
    {
      kind: 'tablet',
      x: 10,
      y: 15,
      script: look('“Two weights upon two hollows. A weight may be pushed, never pulled. Think, then lean.”'),
    },
    ...one('rubble', [
      [1, 15],
      [2, 15],
      [6, 16],
      [8, 21],
      [9, 22],
      [5, 22],
    ]),
    // East: Room of Hours, deliberately out of order around the walls
    { kind: 'runeDawn', x: 26, y: 15, script: rune(2, 'A half-sun rising over a line. The rays point up.') },
    { kind: 'runeNight', x: 31, y: 15, script: rune(1, 'A crescent, and seven small stars.') },
    {
      kind: 'runeNoon',
      x: 26,
      y: 22,
      script: rune(3, 'A full sun, straight overhead. The figure under it has almost no shadow.'),
    },
    {
      kind: 'runeDusk',
      x: 31,
      y: 22,
      script: rune(0, 'A half-sun sinking under a line, and beside it a single lit lamp.'),
    },
    {
      kind: 'mural',
      x: 28,
      y: 14,
      w: 2,
      script: look(
        'A mural: a child lights a lamp in the first panel. In the last, the same child, grown, naps at noon.',
      ),
    },
    // Middle hall: the unlit braziers
    {
      kind: 'lampStone',
      x: 14,
      y: 12,
      script: [
        {
          if: { flag: 'torch' },
          then: look('The flame leans toward your torch as if it knew it.'),
          else: [{ narrate: 'An eternal flame. You light a splinter of old wood from it.' }, { flag: 'torch' }],
        },
      ],
    },
    ...(
      [
        [5, 7, 'brA', 'brB'],
        [28, 7, 'brB', 'brA'],
      ] as const
    ).map(([x, y, f, o]): PropDef => ({
      kind: 'brazierCold',
      x,
      y,
      if: { not: { flag: f } },
      script: [
        {
          if: { flag: 'torch' },
          then: [
            { flag: f },
            { fx: 'chime' },
            {
              if: { flag: o },
              then: [
                {
                  narrate:
                    'The second brazier roars up. Between them, the shadows on the wall agree on something, and a hidden chest stands where there was none.',
                },
                { fx: 'rumble' },
              ],
              else: [{ narrate: 'The brazier catches. Its twin, across the hall, stays dark.' }],
            },
          ],
          else: look('A cold brazier. It wants a flame carried to it.'),
        },
      ],
    })),
    { kind: 'brazier', x: 5, y: 7, if: { flag: 'brA' } },
    { kind: 'brazier', x: 28, y: 7, if: { flag: 'brB' } },
    ...one('pillar', [
      [10, 7],
      [23, 7],
      [10, 12],
      [23, 12],
      [15, 16],
      [20, 16],
      [15, 21],
      [20, 21],
    ]),
    {
      kind: 'lampStone',
      x: 13,
      y: 2,
      script: [
        { narrate: 'A quiet flame. You warm your hands. HP and MP restored.' },
        { heal: true },
        { fx: 'chime' },
        { checkpoint: true },
      ],
    },
    { kind: 'lampStone', x: 20, y: 2 },
  ],
  blocks: [
    { id: 'a', x: 4, y: 17 },
    { id: 'b', x: 7, y: 19 },
  ],
  plates: [
    { x: 4, y: 21 },
    { x: 3, y: 16 },
  ],
  platesFlag: 'weightsDone',
  platesScript: [
    { fx: 'rumble' },
    { narrate: 'Both hollows settle with a sound like a sigh. A niche slides open in the wall.' },
    { give: 'ruinKey' },
    { narrate: 'Obtained the Keeper’s Key.' },
  ],
  exits: [
    { x: 16, y: 28, w: 2, to: 'ruin_court', tx: 14, ty: 3, dir: 'down' },
    { x: 16, y: 1, w: 2, to: 'ruin_throne', tx: 10, ty: 12, dir: 'up' },
  ],
  chests: [
    { id: 'hallW', x: 1, y: 17, item: 'ether', n: 2 },
    { id: 'hallE', x: 32, y: 18, item: 'phoenixFeather' },
    { id: 'hallMid', x: 29, y: 12, item: 'healingPotion', n: 2 },
    { id: 'hallMid2', x: 4, y: 12, gold: 220 },
    { id: 'shadowChest', x: 16, y: 7, item: 'legendaryLedger', if: { all: [{ flag: 'brA' }, { flag: 'brB' }] } },
    { id: 'ante', x: 21, y: 4, item: 'remedy', n: 2 },
  ],
  encounters: [{ x: 1, y: 7, w: 32, h: 20, rate: 0.05, table: ['ruin1', 'ruin2', 'ruin3', 'ruin4', 'ruin5', 'ruin6'] }],
};

export const ruin_throne: MapDef = {
  id: 'ruin_throne',
  name: 'Nomt: The Kept Door',
  theme: 'ruin',
  music: 'ancient',
  dark: 0.25,
  battleBackdrop: 'throne',
  rows: [
    '######################',
    '######################',
    '#####............#####',
    '###................###',
    '##........==........##',
    '##........==........##',
    '##........==........##',
    '##........==........##',
    '##........==........##',
    '##........==........##',
    '##........==........##',
    '###.......==.......###',
    '#####.....==.....#####',
    '##########==##########',
  ],
  props: [
    { kind: 'throne', x: 10, y: 2, w: 2 },
    ...one('brazier', [
      [6, 3],
      [15, 3],
      [4, 8],
      [17, 8],
    ]),
    ...one('pillar', [
      [5, 5],
      [16, 5],
      [5, 11],
      [16, 11],
    ]),
    { kind: 'sentinel', x: 10, y: 4, w: 2, if: { not: { flag: 'sentinelDown' } }, script: [{ run: 'sentinel' }] },
  ],
  exits: [{ x: 10, y: 13, w: 2, to: 'ruin_halls', tx: 16, ty: 2, dir: 'down' }],
  triggers: [{ x: 2, y: 7, w: 18, if: { not: { flag: 'sentinelDown' } }, script: [{ run: 'sentinel' }] }],
};
