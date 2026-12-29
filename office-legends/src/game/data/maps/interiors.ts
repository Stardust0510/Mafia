import type { MapDef, PropDef, Step } from '../../core/types';

const desks = (kind: string, spots: [number, number][]): PropDef[] =>
  spots.map(([x, y]) => ({ kind, x, y, w: 2, h: 1 }));
const one = (kind: string, spots: [number, number][]): PropDef[] => spots.map(([x, y]) => ({ kind, x, y }));
const look = (...lines: string[]): Step[] => lines.map((narrate) => ({ narrate }));
const page = (flag: string, where: string): Step[] => [
  {
    if: { all: [{ flag: 'pagesOn' }, { not: { flag } }] },
    then: [{ narrate: where }, { flag }, { give: 'stampedPage' }],
    else: [{ narrate: 'Nothing here needs you just now.' }],
  },
];

export const office_1f: MapDef = {
  id: 'office_1f',
  name: 'Main Office: Ground Floor',
  theme: 'office',
  music: 'office',
  battleBackdrop: 'office',
  rows: [
    '############################',
    '#W#W#W####WW##WW##W##W#W#W##',
    '#,,,,,,#...........#=======#',
    '#,,,,,,#...........#=======#',
    '#,,,,,,#...........#=======#',
    '#,,,,,,#...........#=======#',
    '#,,,,,,............========#',
    '########...........#########',
    '########...........#########',
    '#..........................#',
    '#..........................#',
    '#.........==========.......#',
    '#.........==========.......#',
    '#.........==========.......#',
    '#............====..........#',
    '#............====..........#',
    '#############====###########',
  ],
  props: [
    {
      kind: 'counterKitchen',
      x: 1,
      y: 2,
      w: 3,
      h: 1,
      script: look('The kettle is on. The jar marked GOOD COFFEE is empty, washed, and somehow accusing.'),
    },
    { kind: 'fridge', x: 4, y: 2, script: look('Someone has labelled everything, including the fridge.') },
    {
      kind: 'noticeboard',
      x: 6,
      y: 1,
      script: page('page2', 'Behind the lunch rota, pinned upside down: a stamped page of the old floor register.'),
    },
    { kind: 'table', x: 2, y: 5, w: 2, h: 1 },
    ...one('plant', [
      [1, 9],
      [26, 9],
      [12, 15],
      [17, 15],
      [18, 2],
    ]),
    ...desks('desk', [
      [9, 3],
      [12, 3],
      [15, 3],
      [9, 5],
      [15, 5],
    ]),
    {
      kind: 'printer',
      x: 8,
      y: 7,
      if: { not: { kills: 'printerGolem', n: 1 } },
      script: [
        {
          if: { all: [{ flag: 'pagesOn' }, { not: { flag: 'page1' } }] },
          then: [
            {
              narrate:
                'In the copier’s out-tray, on top of forty blank sheets: a stamped page of the old floor register.',
            },
            { flag: 'page1' },
            { give: 'stampedPage' },
          ],
          else: [
            {
              if: { quest: 'printer', status: 'active' },
              then: [
                {
                  ask: 'The printer hums on one low, patient note. Its tray slides out by itself, like a jaw.',
                  options: [
                    {
                      text: 'Turn it off and on again.',
                      then: [
                        { narrate: 'It turns itself on again. Then it turns itself on some more.' },
                        { battle: 'printer' },
                        { narrate: 'The printer prints one last page. It says SORRY. The margins are perfect.' },
                      ],
                    },
                    { text: 'Back away slowly.', then: [] },
                  ],
                },
              ],
              else: [{ narrate: 'PAPER JAM IN TRAY 9. The printer has two trays.' }],
            },
          ],
        },
      ],
    },
    {
      kind: 'printerTidy',
      x: 8,
      y: 7,
      if: { kills: 'printerGolem', n: 1 },
      script: [
        {
          if: { all: [{ flag: 'pagesOn' }, { not: { flag: 'page1' } }] },
          then: page('page1', 'Smoothed out at the bottom of the tray: a stamped page of the old floor register.'),
          else: look('It works. It’s a little eager, if anything.'),
        },
      ],
    },
    {
      kind: 'meetingTable',
      x: 21,
      y: 3,
      w: 4,
      h: 2,
      script: look('The whiteboard says AGENDA, and under that, underlined twice: WHY.'),
    },
    { kind: 'counter', x: 5, y: 12, w: 4, h: 1 },
    {
      kind: 'sofa',
      x: 20,
      y: 13,
      w: 3,
      h: 1,
      script: look('The visitors’ sofa. It’s designed so that nobody stays long.'),
    },
    {
      kind: 'logStand',
      x: 11,
      y: 10,
      script: [
        {
          if: { chapter: 2 },
          then: [
            {
              narrate:
                'The visitor log. Every night at 23:40 for a month, someone signed out. The signature column is blank. Not empty: blank, as if the ink had been thanked and dismissed.',
            },
            { flag: 'clueLog' },
          ],
          else: [{ narrate: 'The visitor log. Yours is the first name today.' }],
        },
      ],
    },
    { kind: 'stairsUp', x: 24, y: 9, w: 2, walkable: true },
    { kind: 'stairsDown', x: 3, y: 9, w: 2, walkable: true },
  ],
  npcs: [
    { who: 'role:reception', x: 7, y: 11, dir: 'down', script: [{ run: 'reception' }] },
    {
      who: 'role:facilities',
      x: 5,
      y: 4,
      dir: 'down',
      script: [
        {
          if: { all: [{ item: 'coffeeTin' }, { quest: 'coffee', status: 'active' }] },
          then: [
            {
              say: 'role:facilities',
              text: 'That’s the tin! With tooth marks! ...I don’t want to know. Do I want to know?',
            },
            { take: 'coffeeTin' },
            { flag: 'coffeeReturned' },
          ],
          else: [
            {
              if: { quest: 'coffee', status: 'none' },
              then: [
                {
                  say: 'role:facilities',
                  text: 'You didn’t take the good coffee, did you? No. You’ve got honest shoes. There’s a trail of grounds going down the west stairs, and I don’t do the basement.',
                },
                { quest: 'coffee' },
              ],
            },
          ],
        },
        {
          ask: 'Need something from the cupboard?',
          who: 'role:facilities',
          options: [
            { text: 'Let me see.', then: [{ shop: 'supply' }] },
            {
              text: 'Could I sit for a minute?',
              then: [
                { heal: true },
                { fx: 'chime' },
                { narrate: 'You sit. Somebody hands you a bowl of something hot. HP and MP restored.' },
              ],
            },
            { text: 'No, thanks.', then: [] },
          ],
        },
      ],
    },
    {
      who: 'staffA',
      x: 11,
      y: 6,
      dir: 'up',
      script: [
        {
          if: { quest: 'printer', status: 'done' },
          then: [
            { say: 'staffA', text: 'It printed double-sided. First try. I had to go and stand outside for a while.' },
          ],
          else: [
            {
              if: {
                all: [
                  { quest: 'printer', status: 'active' },
                  { kills: 'printerGolem', n: 1 },
                ],
              },
              then: [
                {
                  say: 'staffA',
                  text: 'It’s over? It’s really over? I’ve been printing at my sister’s house since 2019.',
                },
                { flag: 'printerTold' },
              ],
              else: [
                {
                  if: { chapter: 2 },
                  then: [
                    {
                      say: 'staffA',
                      text: 'The printer’s got worse. It ate four reports and Monday’s minutes. Last night it said my name.',
                    },
                    { quest: 'printer' },
                  ],
                  else: [{ say: 'staffA', text: 'Don’t make eye contact with the printer.' }],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      who: 'staffB',
      x: 22,
      y: 10,
      wander: 2,
      script: [
        {
          if: { chapter: 2 },
          then: [
            {
              say: 'staffB',
              text: 'I’ve checked my own name four times this morning. Still there. Is that a normal thing to check?',
            },
          ],
          else: [
            { say: 'staffB', text: 'That meeting could have been an email. That email could have been a silence.' },
          ],
        },
      ],
    },
  ],
  exits: [
    { x: 13, y: 16, w: 4, to: 'ub', tx: 17, ty: 28, dir: 'down' },
    { x: 24, y: 9, w: 2, to: 'office_2f', tx: 14, ty: 15, dir: 'up' },
    {
      x: 3,
      y: 9,
      w: 2,
      to: 'office_b1',
      tx: 3,
      ty: 4,
      dir: 'down',
      if: { flag: 'metPartner' },
      locked: look('The archive stairs. A rope across them says STAFF ONLY, and, in pencil, NOT EVEN THEN.'),
    },
  ],
  chests: [{ id: 'meetingRoom', x: 26, y: 5, item: 'lunchBox' }],
};

export const office_2f: MapDef = {
  id: 'office_2f',
  name: 'Main Office: Second Floor',
  theme: 'office',
  music: 'office',
  battleBackdrop: 'office',
  rows: [
    '##############################',
    '#W##W##W##W##W##W##W##########',
    '#========#==========#,,,,,,,,#',
    '#========#==========#,,,,,,,,#',
    '#========#==========#,,,,,,,,#',
    '#========#==========#,,,,,,,,#',
    '####==########==########,,####',
    '####==########==########,,####',
    '#............................#',
    '#............................#',
    '#............................#',
    '####..#######....#######..####',
    '####..#######....#######..####',
    '#...........#....#...........#',
    '#...........#....#...........#',
    '#...........#....#...........#',
    '#...........#....#...........#',
    '#...........#....#...........#',
    '##############################',
  ],
  props: [
    { kind: 'execDesk', x: 3, y: 2, w: 4, h: 1 },
    ...one('bookcase', [
      [1, 2],
      [8, 2],
    ]),
    ...one('plant', [
      [8, 5],
      [1, 8],
      [28, 8],
      [13, 13],
      [1, 17],
      [28, 17],
    ]),
    {
      kind: 'meetingTable',
      x: 12,
      y: 3,
      w: 5,
      h: 2,
      script: look('The executive meeting room. Twelve chairs, eleven names on the seating plan.'),
    },
    ...one('shelf', [
      [21, 2],
      [22, 2],
      [23, 2],
      [26, 2],
      [27, 2],
      [28, 2],
    ]),
    ...one('cabinet', [
      [21, 5],
      [28, 5],
    ]),
    {
      kind: 'cabinet',
      x: 25,
      y: 2,
      script: page(
        'page3',
        'Records room, drawer M to P. Between two empty folders: a stamped page of the old floor register.',
      ),
    },
    {
      kind: 'photo',
      x: 16,
      y: 11,
      script: [
        {
          if: { chapter: 2 },
          then: [
            {
              narrate:
                'The team photograph from last summer’s Naadam outing. Everyone is squinting and happy. Between two of them is a space the width of a person. Two hands rest on nobody’s shoulders.',
            },
            { flag: 'cluePhoto' },
          ],
          else: [{ narrate: 'A team photograph from last summer’s Naadam outing. Everyone is squinting and happy.' }],
        },
      ],
    },
    ...desks('desk', [
      [2, 14],
      [8, 14],
      [2, 16],
      [19, 14],
      [25, 14],
      [19, 16],
      [25, 16],
    ]),
    { kind: 'desk', x: 9, y: 16, w: 2, h: 1, script: [{ run: 'emptyDesk' }] },
    { kind: 'mug', x: 9, y: 16, walkable: true, if: { chapter: 2 } },
    ...one('bookcase', [
      [1, 13],
      [11, 13],
      [18, 13],
      [28, 13],
    ]),
    { kind: 'stairsDown', x: 14, y: 16, w: 2, walkable: true },
  ],
  npcs: [
    { who: 'role:managingPartner', x: 5, y: 3, dir: 'down', script: [{ run: 'partner' }] },
    { who: 'role:taxLead', x: 6, y: 14, dir: 'down', script: [{ run: 'taxLead' }] },
    { who: 'role:auditLead', x: 23, y: 14, dir: 'down', script: [{ run: 'auditLead' }] },
    {
      who: 'role:fieldAuditor',
      x: 21,
      y: 15,
      dir: 'right',
      if: { not: { recruited: 'role:fieldAuditor' } },
      script: [{ run: 'fieldAuditor' }],
    },
    {
      who: 'role:mentor',
      x: 13,
      y: 10,
      dir: 'down',
      if: { not: { recruited: 'role:mentor' } },
      script: [{ run: 'mentor' }],
    },
    {
      who: 'staffB',
      x: 4,
      y: 17,
      dir: 'up',
      script: [
        { say: 'staffB', text: 'Transfer pricing. It’s like ordinary pricing, but it moves when you look at it.' },
      ],
    },
  ],
  exits: [{ x: 14, y: 16, w: 2, to: 'office_1f', tx: 24, ty: 10, dir: 'down' }],
};

export const office_b1: MapDef = {
  id: 'office_b1',
  name: 'Main Office: Basement Archive',
  theme: 'basement',
  music: 'dungeon',
  dark: 0.45,
  battleBackdrop: 'archive',
  rows: [
    '##############################',
    '##############################',
    '#......#.............#.......#',
    '#......#.............#.......#',
    '#......#.............#.......#',
    '#....................#.......#',
    '#......#.............#.......#',
    '####.###.............####.####',
    '####.###.............####.####',
    '#......#.............#.......#',
    '#............................#',
    '#......#.............#.......#',
    '#......#.............#.......#',
    '########.............#########',
    '########.............#########',
    '#............................#',
    '#............................#',
    '##############################',
  ],
  props: [
    { kind: 'stairsUp', x: 2, y: 2, w: 2, walkable: true },
    ...[3, 6, 9, 12].flatMap((y) =>
      one('shelf', [
        [10, y],
        [11, y],
        [12, y],
        [16, y],
        [17, y],
        [18, y],
      ]),
    ),
    ...one('crate', [
      [1, 6],
      [5, 9],
      [6, 12],
      [23, 12],
      [28, 9],
      [2, 15],
      [1, 15],
      [1, 16],
    ]),
    ...one('cabinet', [
      [22, 2],
      [28, 2],
      [27, 2],
    ]),
    { kind: 'lectern', x: 25, y: 3, script: [{ run: 'ledger' }] },
    {
      kind: 'noteWall',
      x: 14,
      y: 1,
      script: look(
        'A 1924 inventory, framed: “Item 1: one building. Item 2: one register. Item 3: one door (DO NOT INVENTORY).”',
      ),
    },
    { kind: 'sealedDoor', x: 27, y: 14, w: 2, if: { not: { flag: 'doorOpen' } }, script: [{ run: 'sealedDoor' }] },
    { kind: 'stairsDown', x: 27, y: 14, w: 2, walkable: true, if: { flag: 'doorOpen' } },
    { kind: 'grounds', x: 4, y: 7, walkable: true, if: { quest: 'coffee', status: 'active' } },
    { kind: 'grounds', x: 3, y: 10, walkable: true, if: { quest: 'coffee', status: 'active' } },
    {
      kind: 'chest',
      x: 2,
      y: 11,
      if: { not: { kills: 'mimic', n: 1 } },
      script: [
        {
          if: { quest: 'coffee', status: 'active' },
          then: [
            { narrate: 'A handsome chest, stamped OVERDUE. Coffee grounds all around it. It’s breathing.' },
            { battle: 'mimic' },
            { narrate: 'Inside, among forty years of unpaid invoices: one tin of the good coffee.' },
            { give: 'coffeeTin' },
          ],
          else: [
            {
              narrate: 'A handsome chest, stamped OVERDUE. You have the feeling it’s waiting for you to have a reason.',
            },
          ],
        },
      ],
    },
  ],
  exits: [
    { x: 2, y: 2, w: 2, to: 'office_1f', tx: 3, ty: 10, dir: 'down' },
    {
      x: 27,
      y: 14,
      w: 2,
      to: 'office_b2',
      tx: 5,
      ty: 17,
      dir: 'right',
      if: { flag: 'doorOpen' },
      locked: [{ run: 'sealedDoor' }],
    },
  ],
  triggers: [
    { x: 4, y: 7, w: 1, h: 2, once: 'tut', script: [{ run: 'tutorial' }] },
    { x: 7, y: 5, once: 'tut', script: [{ run: 'tutorial' }] },
  ],
  chests: [
    { id: 'b1a', x: 27, y: 6, item: 'coffeePotion', n: 2 },
    { id: 'b1b', x: 28, y: 12, item: 'mechKeyboard' },
    { id: 'b1c', x: 1, y: 12, gold: 75 },
    { id: 'b1d', x: 22, y: 9, item: 'phoenixFeather' },
  ],
  encounters: [
    {
      x: 8,
      y: 2,
      w: 22,
      h: 15,
      rate: 0.055,
      table: ['arch1', 'arch2', 'arch3', 'arch4'],
      if: { flag: 'tutorialDone' },
    },
  ],
};

const lever = (flag: string, other: string): Step[] => [
  {
    if: { flag },
    then: look('The lever is down. Somewhere, a weight is holding its breath.'),
    else: [
      { fx: 'rumble' },
      { flag },
      {
        if: { flag: other },
        then: [{ narrate: 'Both weights drop. In the hall, the iron gate rolls up into the dark.' }],
        else: [{ narrate: 'You throw the lever. Half a gate’s worth of chain rattles past, then stops.' }],
      },
    ],
  },
];
export const office_b2: MapDef = {
  id: 'office_b2',
  name: 'Below the Archive',
  theme: 'ruin',
  music: 'dungeon',
  dark: 0.5,
  battleBackdrop: 'archive',
  rows: [
    '########################',
    '########################',
    '######............######',
    '######............######',
    '######............######',
    '######............######',
    '######............######',
    '###########..###########',
    '###########..###########',
    '#......##......##......#',
    '#......##......##......#',
    '#......................#',
    '#......................#',
    '#......##......##......#',
    '#########......#########',
    '#########......#########',
    '###..................###',
    '###..................###',
    '###..................###',
    '########################',
  ],
  props: [
    { kind: 'stairsUp', x: 3, y: 16, w: 2, walkable: true },
    { kind: 'lever', x: 3, y: 9, script: lever('leverA', 'leverB') },
    { kind: 'lever', x: 20, y: 9, script: lever('leverB', 'leverA') },
    {
      kind: 'gate',
      x: 11,
      y: 8,
      w: 2,
      if: { not: { all: [{ flag: 'leverA' }, { flag: 'leverB' }] } },
      script: look('An iron gate. Chains run from it into the walls, one to the west and one to the east.'),
    },
    { kind: 'pillar', x: 9, y: 14 },
    { kind: 'pillar', x: 14, y: 14 },
    { kind: 'brazier', x: 7, y: 2 },
    { kind: 'brazier', x: 16, y: 2 },
    { kind: 'registrar', x: 11, y: 3, w: 2, if: { not: { flag: 'registrarDown' } }, script: [{ run: 'registrar' }] },
    {
      kind: 'noteWall',
      x: 12,
      y: 1,
      script: look(
        'Names, thousands of them, cut into the stone in tiny neat rows. Every few lines there’s a smooth place.',
      ),
    },
    ...one('rubble', [
      [5, 13],
      [18, 13],
      [19, 18],
      [1, 13],
    ]),
  ],
  exits: [{ x: 3, y: 16, w: 2, to: 'office_b1', tx: 27, ty: 15, dir: 'down' }],
  triggers: [
    { x: 6, y: 5, w: 12, if: { not: { flag: 'registrarDown' } }, script: [{ run: 'registrar' }] },
    {
      x: 11,
      y: 9,
      w: 2,
      once: 'b2warn',
      script: [{ narrate: 'Cold comes off the gate, and the steady sound of a pen.' }, { checkpoint: true }],
    },
  ],
  chests: [
    { id: 'b2a', x: 1, y: 10, item: 'suuteiTsai', n: 3 },
    { id: 'b2b', x: 22, y: 10, item: 'claritySpecs' },
    { id: 'b2c', x: 20, y: 18, item: 'healingPotion', n: 2 },
  ],
  encounters: [{ x: 1, y: 9, w: 22, h: 10, rate: 0.06, table: ['arch3', 'arch4', 'arch5'] }],
};

export const agency_1f: MapDef = {
  id: 'agency_1f',
  name: 'Credit Rating Agency: Ground Floor',
  theme: 'agency',
  music: 'agency',
  battleBackdrop: 'office',
  rows: [
    '##########################',
    '#W#W#W#W##WWWW##W#W#W#W#W#',
    '#........#======#,,,,,,,,#',
    '#........#======#,,,,,,,,#',
    '#........#======#,,,,,,,,#',
    '#........#======#,,,,,,,,#',
    '####..######==######,,####',
    '####..######==######,,####',
    '#........................#',
    '#........................#',
    '#..........====..........#',
    '#..........====..........#',
    '#..........====..........#',
    '#..........====..........#',
    '###########====###########',
  ],
  props: [
    ...desks('deskGlass', [
      [1, 3],
      [6, 3],
      [1, 5],
      [6, 5],
    ]),
    {
      kind: 'screenWall',
      x: 3,
      y: 1,
      w: 3,
      script: look(
        'A wall of charts. Every line has been drawn by hand on top of the printed one, and the hand was shaking.',
      ),
    },
    {
      kind: 'meetingTable',
      x: 11,
      y: 3,
      w: 4,
      h: 1,
      script: look('The conference room. A card on the table: THE ANSWER “IT DEPENDS” MUST BE FOLLOWED BY “ON”.'),
    },
    {
      kind: 'pingpong',
      x: 19,
      y: 3,
      w: 3,
      h: 2,
      script: look('Table tennis. The scoreboard includes confidence intervals.'),
    },
    { kind: 'sofa', x: 22, y: 2, w: 2, h: 1 },
    { kind: 'counterKitchen', x: 17, y: 2, w: 2, h: 1 },
    { kind: 'counter', x: 6, y: 11, w: 4, h: 1 },
    ...one('plantTall', [
      [1, 8],
      [24, 13],
      [1, 13],
      [10, 13],
      [15, 13],
    ]),
    {
      kind: 'scales',
      x: 17,
      y: 10,
      script: look('A bronze pair of scales in a glass case, very old. The pans are empty, and one hangs lower.'),
    },
    { kind: 'stairsUp', x: 22, y: 8, w: 2, walkable: true },
  ],
  npcs: [
    { who: 'role:agencyReception', x: 8, y: 10, dir: 'down', script: [{ run: 'agencyReception' }] },
    {
      who: 'role:analyst',
      x: 5,
      y: 4,
      dir: 'left',
      if: { all: [{ not: { recruited: 'role:analyst' } }, { not: { flag: 'metAgencyHead' } }] },
      script: [{ run: 'analyst' }],
    },
    {
      who: 'staffC',
      x: 3,
      y: 4,
      dir: 'up',
      script: [
        { say: 'staffC', text: 'We don’t take sides. We take measurements. Sometimes the measurements take sides.' },
      ],
    },
    {
      who: 'staffC',
      x: 20,
      y: 5,
      wander: 1,
      script: [
        { say: 'staffC', text: 'You work for that firm on Peace Avenue? Do you people really have a haunted printer?' },
      ],
    },
  ],
  exits: [
    { x: 11, y: 14, w: 4, to: 'ub', tx: 69, ty: 44, dir: 'down' },
    { x: 22, y: 8, w: 2, to: 'agency_2f', tx: 21, ty: 9, dir: 'left' },
  ],
};

export const agency_2f: MapDef = {
  id: 'agency_2f',
  name: 'Credit Rating Agency: Second Floor',
  theme: 'agency',
  music: 'agency',
  battleBackdrop: 'office',
  rows: [
    '##########################',
    '#W#W#W####WWWW####W#W#W#W#',
    '#=======#.......#,,,,,,,,#',
    '#=======#.......#,,,,,,,,#',
    '#=======#.......#,,,,,,,,#',
    '#=======#.......#,,,,,,,,#',
    '###==######..#######,,####',
    '###==######..#######,,####',
    '#........................#',
    '#........................#',
    '#........................#',
    '#################..#######',
    '#################..#######',
    '############.............#',
    '############.............#',
    '############.............#',
    '##########################',
  ],
  props: [
    { kind: 'execDesk', x: 2, y: 2, w: 4, h: 1 },
    ...one('plantTall', [
      [7, 5],
      [1, 5],
      [1, 10],
      [24, 10],
    ]),
    { kind: 'meetingTable', x: 10, y: 3, w: 5, h: 1 },
    ...desks('deskGlass', [
      [17, 3],
      [22, 3],
      [17, 5],
    ]),
    {
      kind: 'screenWall',
      x: 19,
      y: 1,
      w: 3,
      script: look(
        'Eleven months of the city’s outlook, as one line. It points at the floor. Somebody has extended it in pencil, off the edge of the paper and onto the wall.',
      ),
    },
    { kind: 'stairsDown', x: 22, y: 8, w: 2, walkable: true },
    ...one('shelf', [
      [12, 13],
      [13, 13],
      [14, 13],
      [15, 13],
      [20, 13],
      [21, 13],
      [22, 13],
      [23, 13],
    ]),
    {
      kind: 'cabinet',
      x: 24,
      y: 13,
      script: look('Restricted archive. The oldest folder is labelled NOMT (SOVEREIGN). Rating: withdrawn.'),
    },
  ],
  npcs: [
    { who: 'role:agencyHead', x: 4, y: 3, dir: 'down', script: [{ run: 'agencyHead' }] },
    { who: 'role:committeeChair', x: 12, y: 2, dir: 'down', script: [{ run: 'committee' }] },
    {
      who: 'role:analyst',
      x: 14,
      y: 5,
      dir: 'left',
      if: { all: [{ not: { recruited: 'role:analyst' } }, { flag: 'metAgencyHead' }] },
      script: [
        {
          say: 'role:analyst',
          text: 'Answer {committeeChair} honestly. It’s the only thing that’s ever worked in here.',
        },
      ],
    },
    {
      who: 'role:researcher',
      x: 20,
      y: 4,
      dir: 'down',
      if: { not: { recruited: 'role:researcher' } },
      script: [{ run: 'researcher' }],
    },
  ],
  exits: [{ x: 22, y: 8, w: 2, to: 'agency_1f', tx: 22, ty: 9, dir: 'down' }],
  chests: [
    { id: 'agencyArchive', x: 24, y: 15, item: 'ether', n: 2 },
    { id: 'agencyArchive2', x: 12, y: 15, item: 'oldCoin' },
  ],
};

export const cafe: MapDef = {
  id: 'cafe',
  name: 'Blue Kettle Café',
  theme: 'cozy',
  music: 'city',
  battleBackdrop: 'office',
  rows: [
    '##############',
    '#W##W####W##W#',
    '#............#',
    '#............#',
    '#............#',
    '#............#',
    '#............#',
    '#............#',
    '######..######',
  ],
  props: [
    { kind: 'counterKitchen', x: 4, y: 3, w: 6, h: 1 },
    { kind: 'stove', x: 1, y: 2 },
    ...one('tableRound', [
      [2, 5],
      [11, 5],
      [2, 7],
      [11, 7],
    ]),
    ...one('plant', [[12, 2]]),
  ],
  npcs: [
    {
      who: 'cafeOwner',
      x: 6,
      y: 2,
      dir: 'down',
      script: [
        {
          if: { all: [{ quest: 'emptyDesk', status: 'active' }, { not: { flag: 'askedCafe' } }] },
          then: [
            {
              say: 'cafeOwner',
              text: 'Two teas? From the Main Office? Every morning, quarter past eight. One of them was you, dear.',
            },
            {
              say: 'cafeOwner',
              text: 'The other one... oh. Oh, that’s strange. I remember the salt. “A bit more. A bit more. Perfect.” And humming. I don’t remember a face.',
            },
            { flag: 'askedCafe' },
            { say: 'role:mentor', text: 'Humming. ...{hero}, we need to go back to that desk.' },
          ],
        },
        {
          ask: 'What can I get you?',
          who: 'cafeOwner',
          options: [
            { text: 'The menu, please.', then: [{ shop: 'cafe' }] },
            {
              text: 'Any news?',
              then: [
                {
                  if: { chapter: 3 },
                  then: [
                    {
                      say: 'cafeOwner',
                      text: 'People come in, order, and forget to sit down. I’ve started writing names on the cups twice.',
                    },
                  ],
                  else: [
                    {
                      say: 'cafeOwner',
                      text: 'The elder up in the ger district has run out of tea again. Hint, hint.',
                    },
                  ],
                },
              ],
            },
            { text: 'Just warming up.', then: [] },
          ],
        },
      ],
    },
    {
      who: 'walkerA',
      x: 3,
      y: 5,
      dir: 'left',
      script: [{ say: 'walkerA', text: 'Tsuivan here fixes most things. Not all things. Most.' }],
    },
  ],
  exits: [{ x: 6, y: 8, w: 2, to: 'ub', tx: 25, ty: 28, dir: 'down' }],
};

export const store: MapDef = {
  id: 'store',
  name: 'Department Store',
  theme: 'cozy',
  music: 'city',
  battleBackdrop: 'office',
  rows: [
    '################',
    '#W#W##WW##W#W###',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#######..#######',
  ],
  props: [
    { kind: 'counter', x: 6, y: 3, w: 4, h: 1 },
    ...one('rack', [
      [2, 3],
      [4, 3],
      [2, 5],
      [4, 5],
      [11, 3],
      [13, 3],
      [11, 5],
      [13, 5],
    ]),
  ],
  npcs: [
    {
      who: 'shopkeeper',
      x: 7,
      y: 2,
      dir: 'down',
      script: [
        {
          say: 'shopkeeper',
          text: 'Ground floor: cashmere, kettles, swords. The swords are new. People started asking.',
        },
        { shop: 'store' },
      ],
    },
  ],
  exits: [{ x: 7, y: 8, w: 2, to: 'ub', tx: 5, ty: 28, dir: 'down' }],
  chests: [{ id: 'storeCorner', x: 14, y: 7, item: 'ankleBone' }],
};

export const ger: MapDef = {
  id: 'ger',
  name: 'Ger',
  theme: 'cozy',
  music: 'city',
  battleBackdrop: 'steppe',
  rows: [
    '   ########   ',
    '  ###WW####   ',
    ' ##========## ',
    ' #==========# ',
    ' #==========# ',
    ' #==========# ',
    ' ##========## ',
    '  ###====###  ',
    '    ##==##    ',
  ],
  props: [
    {
      kind: 'stove',
      x: 6,
      y: 4,
      script: look('The stove sits at the centre, as it should. The kettle’s on, for whoever comes.'),
    },
    {
      kind: 'orangeChest',
      x: 6,
      y: 2,
      w: 2,
      script: look(
        'A painted orange chest, a small lamp, family photographs. You step around the stove clockwise without being told.',
      ),
    },
    { kind: 'bedGer', x: 2, y: 4, w: 2, h: 1 },
    { kind: 'bedGer', x: 10, y: 4, w: 2, h: 1 },
  ],
  npcs: [
    {
      who: 'child',
      x: 9,
      y: 5,
      wander: 1,
      script: [
        { say: 'child', text: 'Grandpa’s outside being mysterious. You can rest here! Everybody does.' },
        { heal: true },
        { fx: 'chime' },
        { narrate: 'HP and MP restored.' },
      ],
    },
  ],
  exits: [{ x: 6, y: 8, w: 2, to: 'ub', tx: 5, ty: 6, dir: 'down' }],
};
