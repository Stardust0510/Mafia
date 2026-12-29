import type { MapDef, PropDef, Step } from '../../core/types';

const reading = (flag: string, look: string): Step[] => [
  {
    if: { all: [{ quest: 'invisibleRisk', status: 'active' }, { not: { flag } }] },
    then: [
      { narrate: look },
      { narrate: 'You hold out the instrument. The numbers slide, all of them, to the south.' },
      { flag },
      { give: 'reading' },
    ],
    else: [{ narrate: look }],
  },
];
const row = (kind: string, y: number, xs: number[]): PropDef[] => xs.map((x) => ({ kind, x, y }));

/** Ulaanbaatar. Distances are compressed; landmarks keep their real relationships (north is up). */
export const ub: MapDef = {
  id: 'ub',
  name: 'Ulaanbaatar',
  theme: 'city',
  music: 'city',
  outdoors: true,
  battleBackdrop: 'steppe',
  size: [80, 72],
  fill: 'grass',
  zones: [
    { x: 0, y: 0, w: 80, h: 10, name: 'Ger District', music: 'exploration' },
    { x: 33, y: 18, w: 16, h: 10, name: 'Sükhbaatar Square' },
    { x: 0, y: 34, w: 13, h: 10, name: 'Children’s Garden' },
    { x: 45, y: 48, w: 35, h: 7, name: 'Amusement Park' },
    { x: 21, y: 60, w: 17, h: 12, name: 'Zaisan Memorial', music: 'exploration' },
    { x: 0, y: 54, w: 80, h: 18, name: 'Bogd Khan Mountain', music: 'exploration' },
    { x: 0, y: 28, w: 80, h: 6, name: 'Peace Avenue' },
  ],
  paint: [
    { scatter: 'flowers', on: 'grass', x: 0, y: 0, w: 80, h: 72, chance: 0.08 },
    // Northern ger district
    { t: 'dirt', x: 0, y: 1, w: 80, h: 8 },
    { scatter: 'grass', on: 'dirt', x: 0, y: 1, w: 80, h: 8, chance: 0.22 },
    { t: 'walk', x: 0, y: 9, w: 80, h: 1 },
    { t: 'road', x: 0, y: 10, w: 80, h: 2 },
    { t: 'walk', x: 0, y: 12, w: 80, h: 1 },
    // Streets running north-south
    { t: 'walk', x: 28, y: 12, w: 5, h: 48 },
    { t: 'roadV', x: 29, y: 12, w: 3, h: 42 },
    { t: 'walk', x: 49, y: 12, w: 4, h: 33 },
    { t: 'roadV', x: 50, y: 12, w: 2, h: 33 },
    // Sükhbaatar Square
    { t: 'plaza', x: 33, y: 18, w: 16, h: 10 },
    // Peace Avenue
    { t: 'walk', x: 0, y: 28, w: 80, h: 1 },
    { t: 'road', x: 0, y: 29, w: 80, h: 4 },
    { t: 'walk', x: 0, y: 33, w: 80, h: 1 },
    { t: 'zebra', x: 17, y: 29, w: 2, h: 4 },
    { t: 'zebra', x: 40, y: 29, w: 2, h: 4 },
    { t: 'zebra', x: 65, y: 29, w: 2, h: 4 },
    // Southern ring street
    { t: 'walk', x: 0, y: 44, w: 80, h: 1 },
    { t: 'road', x: 0, y: 45, w: 80, h: 2 },
    { t: 'walk', x: 0, y: 47, w: 80, h: 1 },
    { t: 'zebra', x: 29, y: 45, w: 3, h: 2 },
    { t: 'zebra', x: 69, y: 45, w: 2, h: 2 },
    { t: 'zebra', x: 50, y: 45, w: 2, h: 2 },
    { t: 'plaza', x: 44, y: 48, w: 22, h: 1 },
    { t: 'plaza', x: 49, y: 48, w: 3, h: 6 },
    { t: 'plaza', x: 60, y: 48, w: 3, h: 6 },
    { t: 'plaza', x: 13, y: 34, w: 2, h: 10 },
    { t: 'plaza', x: 1, y: 39, w: 12, h: 1 },
    // Tuul River, with shallow fords that freeze in winter
    { t: 'sand', x: 0, y: 54, w: 80, h: 1 },
    { t: 'water', x: 0, y: 55, w: 80, h: 4 },
    { t: 'sand', x: 0, y: 59, w: 80, h: 1 },
    { t: 'ford', x: 10, y: 55, w: 9, h: 4 },
    { t: 'ford', x: 58, y: 55, w: 7, h: 4 },
    { t: 'bridge', x: 28, y: 54, w: 5, h: 6 },
    // Bogd Khan Mountain and Zaisan
    { scatter: 'tree', on: 'grass', x: 0, y: 60, w: 80, h: 12, chance: 0.42 },
    { t: 'cliff', x: 21, y: 63, w: 17, h: 1 },
    { t: 'cliff', x: 20, y: 63, w: 1, h: 9 },
    { t: 'cliff', x: 38, y: 63, w: 1, h: 4 },
    { t: 'plaza', x: 21, y: 64, w: 17, h: 8 },
    { t: 'steps', x: 28, y: 60, w: 5, h: 4 },
    { t: 'trail', x: 38, y: 67, w: 30, h: 2 },
    { t: 'trail', x: 52, y: 61, w: 2, h: 7 },
    { t: 'trail', x: 33, y: 61, w: 21, h: 1 },
    { t: 'trail', x: 63, y: 61, w: 12, h: 9 },
    { t: 'trail', x: 4, y: 61, w: 24, h: 1 },
    { t: 'trail', x: 4, y: 61, w: 8, h: 8 },
  ],
  structures: [
    { kind: 'ger', x: 4, y: 3, w: 3, h: 3 },
    { kind: 'ger', x: 11, y: 2, w: 3, h: 3 },
    { kind: 'ger', x: 18, y: 4, w: 3, h: 3 },
    { kind: 'house', x: 24, y: 2, w: 4, h: 3 },
    { kind: 'ger', x: 34, y: 3, w: 3, h: 3 },
    { kind: 'house', x: 41, y: 2, w: 4, h: 3 },
    { kind: 'ger', x: 48, y: 4, w: 3, h: 3 },
    { kind: 'ger', x: 57, y: 2, w: 3, h: 3 },
    { kind: 'house', x: 64, y: 4, w: 4, h: 3 },
    { kind: 'ger', x: 72, y: 3, w: 3, h: 3 },
    { kind: 'apartment', x: 2, y: 13, w: 9, h: 6 },
    { kind: 'apartment2', x: 14, y: 13, w: 11, h: 5 },
    { kind: 'palace', x: 33, y: 13, w: 16, h: 5, label: 'GOVERNMENT PALACE' },
    { kind: 'statue', x: 40, y: 22, w: 2, h: 2 },
    { kind: 'apartment', x: 55, y: 13, w: 9, h: 6 },
    { kind: 'apartment2', x: 67, y: 13, w: 11, h: 6 },
    { kind: 'store', x: 1, y: 21, w: 10, h: 7, label: 'DEPARTMENT STORE' },
    { kind: 'mainOffice', x: 13, y: 19, w: 10, h: 9, label: 'MAIN OFFICE' },
    { kind: 'cafe', x: 24, y: 24, w: 4, h: 4, label: 'CAFÉ' },
    { kind: 'theatre', x: 55, y: 21, w: 10, h: 7 },
    { kind: 'apartment', x: 68, y: 22, w: 10, h: 6 },
    { kind: 'apartment2', x: 16, y: 36, w: 11, h: 6 },
    { kind: 'blueSky', x: 37, y: 34, w: 8, h: 10, label: 'BLUE SKY' },
    { kind: 'hotel', x: 54, y: 35, w: 8, h: 9 },
    { kind: 'agency', x: 65, y: 35, w: 10, h: 9, label: 'CREDIT RATING AGENCY' },
    { kind: 'wheel', x: 53, y: 48, w: 6, h: 6 },
    { kind: 'memorial', x: 25, y: 65, w: 9, h: 3 },
    { kind: 'apartment', x: 2, y: 49, w: 9, h: 5 },
    { kind: 'apartment2', x: 14, y: 49, w: 11, h: 5 },
  ],
  props: [
    ...row('lamp', 28, [3, 12, 23, 47, 58, 72]),
    ...row('lamp', 33, [7, 21, 35, 47, 60, 76]),
    ...row('lamp', 44, [6, 26, 46, 63, 77]),
    ...row('lamp', 18, [34, 47]),
    ...row('lamp', 26, [34, 47]),
    ...row('lamp', 54, [57, 35]),
    ...row('planter', 20, [36, 45]),
    ...row('planter', 25, [36, 45]),
    ...row('bench', 24, [35, 46]),
    ...row('bench', 38, [3, 7, 10]),
    ...row('larch', 35, [2, 5, 8, 11]),
    ...row('larch', 37, [2, 6, 10]),
    ...row('larch', 41, [2, 5, 8, 11]),
    ...row('larch', 43, [3, 7, 10]),
    ...row('larch', 34, [47, 48, 53]),
    ...row('larch', 42, [47, 48]),
    ...row('larch', 51, [45, 47, 65, 68, 72, 76]),
    ...row('larch', 49, [67, 70, 74]),
    ...row('larch', 7, [2, 16, 31, 45, 62, 77]),
    ...row('larch', 20, [53, 66]),
    ...row('larch', 23, [53, 66]),
    ...row('signal', 28, [16, 39, 64]),
    ...row('signal', 33, [19, 42, 67]),
    { kind: 'busStop', x: 31, y: 28, w: 2, h: 1 },
    { kind: 'busStop', x: 55, y: 33, w: 2, h: 1 },
    { kind: 'stall', x: 25, y: 34, w: 2, h: 1 },
    { kind: 'carousel', x: 63, y: 50, w: 2, h: 2 },
    {
      kind: 'marker',
      x: 41,
      y: 24,
      walkable: true,
      script: reading(
        'readStatue',
        'A horseman on a granite plinth, one arm raised to the square. Pigeons hold a meeting on his hat.',
      ),
    },
    {
      kind: 'marker',
      x: 56,
      y: 54,
      walkable: true,
      script: reading(
        'readWheel',
        'The Ferris wheel creaks in the wind. One cabin near the top is lit, though nobody is on the ride.',
      ),
    },
    {
      kind: 'marker',
      x: 14,
      y: 54,
      walkable: true,
      script: reading('readRiver', 'Water moves under the ice, or something that has learned to look like water.'),
    },
    {
      kind: 'ovoo',
      x: 24,
      y: 69,
      w: 2,
      h: 1,
      script: [
        {
          narrate:
            'An ovoo: a cairn of stones tied with blue silk. People walk around it three times, clockwise, and add a stone.',
        },
        {
          if: { not: { flag: 'ovooStone' } },
          then: [
            { narrate: 'You walk your three circles and leave a stone of your own. The wind drops, politely.' },
            { flag: 'ovooStone' },
            { heal: true },
          ],
        },
      ],
    },
    {
      kind: 'plaque',
      x: 36,
      y: 69,
      script: [
        {
          narrate:
            'Scratched under the official plaque, in much older letters: “Where the great wheel looks at itself in the river, five steps from the lamp, the shy one sleeps.”',
        },
        { quest: 'zaisanTreasure' },
      ],
    },
    {
      kind: 'signpost',
      x: 27,
      y: 48,
      script: [
        {
          narrate:
            '↑ Peace Avenue, Main Office, Sükhbaatar Square.   → Amusement Park, Credit Rating Agency.   ↓ Tuul Bridge, Zaisan.',
        },
      ],
    },
    {
      kind: 'signpost',
      x: 63,
      y: 34,
      script: [{ narrate: 'CREDIT RATING AGENCY: entrance on the south side of the building.' }],
    },
    { kind: 'signpost', x: 27, y: 13, script: [{ narrate: '↑ Ger district.   ↓ Peace Avenue.' }] },
  ],
  npcs: [
    {
      who: 'photographer',
      x: 38,
      y: 25,
      wander: 1,
      script: [
        {
          if: { chapter: 3 },
          then: [
            {
              say: 'photographer',
              text: 'Funny thing. I develop last night’s pictures of the square and there’s a tower in them. White. There’s no tower.',
            },
          ],
          else: [
            {
              say: 'photographer',
              text: 'Picture with the horseman? No? Suit yourself. Everyone wants one eventually.',
            },
          ],
        },
      ],
    },
    {
      who: 'vendor',
      x: 25,
      y: 35,
      dir: 'down',
      script: [
        {
          say: 'vendor',
          text: 'Khuushuur, hot! Twenty-five each. Best thing on Peace Avenue, and I’ve eaten everything on Peace Avenue.',
        },
        {
          ask: 'Buy one khuushuur? (25 gold)',
          who: 'vendor',
          options: [
            {
              text: 'One, please.',
              if: { gold: 25 },
              then: [{ gold: -25 }, { give: 'khuushuur' }, { say: 'vendor', text: 'Mind, it bites back.' }],
            },
            { text: 'Just looking.', then: [] },
          ],
        },
      ],
    },
    {
      who: 'merchant',
      x: 9,
      y: 34,
      dir: 'up',
      script: [
        {
          if: { quest: 'merchant', status: 'done' },
          then: [
            {
              say: 'merchant',
              text: 'My friend! See? Everything still here. Even the bits I hoped the wolves had taken.',
            },
          ],
          else: [
            {
              if: { item: 'merchantPack' },
              then: [
                {
                  say: 'merchant',
                  text: 'My pack! With teeth in it! You’re braver than you look, and you look quite brave.',
                },
                { take: 'merchantPack' },
                { flag: 'packReturned' },
              ],
              else: [
                {
                  if: { chapter: 2 },
                  then: [
                    {
                      say: 'merchant',
                      text: 'I came to sell felt on Peace Avenue. Took a short cut through the forest under Bogd Khan. Wolves took my pack. I took the hint.',
                    },
                    { quest: 'merchant' },
                  ],
                  else: [
                    {
                      say: 'merchant',
                      text: 'Is this Peace Avenue? It’s very long. I’ve been lost on it since Thursday.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      who: 'elder',
      x: 9,
      y: 6,
      dir: 'down',
      script: [
        {
          if: { flag: 'teaGiven' },
          then: [
            {
              say: 'elder',
              text: 'Remember: their day began when the first lamp was lit. Dusk, then night, then dawn, then noon. We always start counting in the dark.',
            },
          ],
          else: [
            {
              if: { all: [{ quest: 'elderTea', status: 'active' }, { item: 'suuteiTsai' }] },
              then: [
                { say: 'elder', text: 'Ahh. Salted properly. Sit. I’ll give you a story for it.' },
                { take: 'suuteiTsai' },
                {
                  say: 'elder',
                  text: 'My grandmother told me of a city under the city. She made it up, she said. She was a poor liar.',
                },
                {
                  say: 'elder',
                  text: 'In that place the day didn’t begin at dawn. It began at dusk, with the lighting of the first lamp. Dusk, night, dawn, noon. That was one whole day.',
                },
                { flag: 'nomtDay' },
                { flag: 'teaGiven' },
              ],
              else: [
                {
                  say: 'elder',
                  text: 'You’re letting the heat out, and we’re outside. Have you any milk tea? I tell better stories with milk tea.',
                },
                { quest: 'elderTea' },
              ],
            },
          ],
        },
      ],
    },
    {
      who: 'child',
      x: 21,
      y: 7,
      wander: 3,
      script: [
        {
          if: { season: 'winter' },
          then: [
            {
              say: 'child',
              text: 'The river’s frozen! You can walk right over at the shallow bits! Don’t tell my mum I told you!',
            },
          ],
          else: [{ say: 'child', text: 'Is it winter yet? Is it winter now? ...What about now?' }],
        },
      ],
    },
    {
      who: 'walkerA',
      x: 20,
      y: 28,
      patrol: [
        [34, 28],
        [2, 28],
      ],
      script: [{ say: 'walkerA', text: 'Sorry, I’m late. I don’t remember what for.' }],
    },
    {
      who: 'walkerB',
      x: 44,
      y: 33,
      patrol: [
        [70, 33],
        [32, 33],
      ],
      script: [
        {
          if: { chapter: 3 },
          then: [{ say: 'walkerB', text: 'My phone says I’ve a meeting with “ ”. Just that. A space.' }],
          else: [{ say: 'walkerB', text: 'The traffic on Peace Avenue is a kind of weather, really.' }],
        },
      ],
    },
    {
      who: 'walkerC',
      x: 42,
      y: 20,
      wander: 3,
      script: [
        {
          say: 'walkerC',
          text: 'At Naadam the whole city empties out to the horse races. It’s the only day you can hear the square breathe.',
        },
      ],
    },
    {
      who: 'walkerD',
      x: 70,
      y: 44,
      patrol: [
        [78, 44],
        [53, 44],
      ],
      script: [
        {
          say: 'walkerD',
          text: 'That’s the rating agency. Own building, own rules. Nothing to do with the firm on Peace Avenue. They get asked that a lot.',
        },
      ],
    },
    {
      who: 'walkerC',
      x: 50,
      y: 48,
      wander: 2,
      script: [
        {
          say: 'walkerC',
          text: 'The park’s closed for the season, but the wheel still turns. Nobody’s allowed to say why.',
        },
      ],
    },
    {
      who: 'role:managingPartner',
      x: 27,
      y: 69,
      dir: 'right',
      if: { all: [{ flag: 'sentinelDown' }, { not: { flag: 'sealDecided' } }] },
      script: [{ run: 'decision' }],
    },
    {
      who: 'role:agencyHead',
      x: 31,
      y: 69,
      dir: 'left',
      if: { all: [{ flag: 'sentinelDown' }, { not: { flag: 'sealDecided' } }] },
      script: [{ run: 'decision' }],
    },
  ],
  exits: [
    { x: 17, y: 27, w: 2, to: 'office_1f', tx: 14, ty: 15, dir: 'up' },
    { x: 69, y: 43, w: 2, to: 'agency_1f', tx: 12, ty: 13, dir: 'up' },
    { x: 25, y: 27, w: 2, to: 'cafe', tx: 6, ty: 7, dir: 'up' },
    { x: 5, y: 27, w: 2, to: 'store', tx: 7, ty: 7, dir: 'up' },
    { x: 5, y: 5, to: 'ger', tx: 6, ty: 7, dir: 'up' },
  ],
  triggers: [
    { x: 28, y: 62, w: 5, if: { flag: 'committeeDone' }, once: 'ambushed', script: [{ run: 'zaisanAmbush' }] },
    {
      x: 26,
      y: 68,
      w: 7,
      if: { all: [{ flag: 'committeeDone' }, { not: { flag: 'gateOpen' } }] },
      script: [{ run: 'zaisanGate' }],
    },
    {
      x: 66,
      y: 63,
      w: 2,
      h: 6,
      if: { all: [{ quest: 'merchant', status: 'active' }, { not: { item: 'merchantPack' } }] },
      once: 'wolfDen',
      script: [
        { narrate: 'An embroidered pack lies in the trampled snow and needles. Behind it, three pairs of eyes.' },
        { battle: 'wolfPack' },
        { give: 'merchantPack' },
        { narrate: 'Recovered the merchant’s pack.' },
      ],
    },
  ],
  chests: [
    { id: 'gerHill', x: 78, y: 7, item: 'ankleBone' },
    { id: 'parkBench', x: 1, y: 42, item: 'khuushuur', n: 2 },
    { id: 'forestEast', x: 73, y: 62, item: 'healingPotion', n: 2 },
    { id: 'forestWest', x: 5, y: 67, item: 'ether', n: 2 },
    { id: 'behindStore', x: 0, y: 24, gold: 60 },
    { id: 'agencyBack', x: 76, y: 36, item: 'coffeePotion', n: 3 },
    {
      id: 'zaisanHoard',
      x: 62,
      y: 54,
      item: 'emberRing',
      hidden: true,
      if: { quest: 'zaisanTreasure', status: 'active' },
    },
  ],
  encounters: [
    { x: 38, y: 61, w: 42, h: 11, rate: 0.07, table: ['wolves', 'wolves', 'river1'], if: { chapter: 2 } },
    { x: 0, y: 60, w: 20, h: 12, rate: 0.07, table: ['wolves', 'river1'], if: { chapter: 2 } },
    {
      x: 0,
      y: 55,
      w: 80,
      h: 4,
      rate: 0.08,
      table: ['river1', 'river2'],
      if: { all: [{ chapter: 3 }, { season: 'winter' }] },
    },
  ],
  traffic: [
    { y: 29, dir: 'left', speed: 44, count: 4 },
    { y: 30, dir: 'left', speed: 58, count: 3 },
    { y: 31, dir: 'right', speed: 56, count: 3 },
    { y: 32, dir: 'right', speed: 42, count: 4 },
    { y: 45, dir: 'left', speed: 40, count: 3 },
    { y: 46, dir: 'right', speed: 46, count: 3 },
  ],
};
// The memorial ring itself opens the gate once it has been weighed.
ub.props!.push({
  kind: 'marker',
  x: 28,
  y: 68,
  w: 3,
  walkable: true,
  if: { flag: 'gateOpen' },
  script: [{ run: 'zaisanGate' }],
});
