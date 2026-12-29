import type { EncounterDef, EnemyDef, Stats } from '../../core/types';

const s = (hp: number, atk: number, def: number, mag: number, spd: number, eva = 0.04, crit = 0.04): Stats => ({
  hp, mp: 0, atk, def, mag, spd, crit, acc: 0.93, eva,
});

const list: EnemyDef[] = [
  {
    id: 'goblin', name: 'Paperwork Goblin', sprite: 'goblin', level: 1, desc: 'Lives in the third drawer. Files nothing.',
    stats: s(41, 14, 6, 6, 9), affinity: { fire: 1.6, water: 1.3 },
    pattern: [{ skill: 'e_claw', weight: 3 }, { skill: 'e_papercut', weight: 2 }],
    xp: 14, gold: 12, loot: [{ item: 'coffeePotion', chance: 0.25 }], steal: 'coffeePotion',
  },
  {
    id: 'wisp', name: 'Ink Wisp', sprite: 'wisp', level: 2, desc: 'A sentence that lost its page.',
    stats: s(34, 10, 4, 15, 12, 0.12), affinity: { dark: 0.4, light: 1.7, water: 1.4 }, immune: ['poison'],
    pattern: [{ skill: 'e_ink', weight: 3 }, { skill: 'e_claw', weight: 1 }],
    xp: 16, gold: 10, loot: [{ item: 'remedy', chance: 0.15 }], steal: 'remedy',
  },
  {
    id: 'slime', name: 'Spreadsheet Slime', sprite: 'slime', level: 3, desc: 'Divides itself by zero when nobody is looking.',
    stats: s(81, 17, 10, 14, 7, 0), affinity: { ice: 1.6, lightning: 1.5, earth: 0.6, water: 0.5 },
    pattern: [{ skill: 'e_goo', weight: 2 }, { skill: 'e_claw', weight: 2 }],
    xp: 24, gold: 18, loot: [{ item: 'buuz', chance: 0.25 }], steal: 'energyDrink',
  },
  {
    id: 'mimic', name: 'Invoice Mimic', sprite: 'mimic', level: 3, desc: 'Net thirty days. Then teeth.',
    stats: s(158, 27, 11, 10, 8), affinity: { fire: 1.6, dark: 0.7 },
    pattern: [{ skill: 'e_claw', weight: 2 }, { skill: 'e_papercut', weight: 2 }],
    charge: { skill: 'e_chomp', every: 3, warn: 'The Mimic’s lid creaks open, wide...' },
    xp: 50, gold: 90, loot: [{ item: 'ether', chance: 1 }], steal: 'goldenCalculator',
  },
  {
    id: 'wolf', name: 'Steppe Wolf', sprite: 'wolf', level: 4, desc: 'Lean, patient, and not alone.',
    stats: s(77, 26, 8, 7, 15, 0.08, 0.1), affinity: { fire: 1.5, ice: 0.6 },
    pattern: [{ skill: 'e_claw', weight: 3 }, { skill: 'e_bite', weight: 2 }, { skill: 'e_howl', weight: 1, when: 'opening' }],
    xp: 30, gold: 16, loot: [{ item: 'khuushuur', chance: 0.2 }], steal: 'ankleBone',
  },
  {
    id: 'riverWraith', name: 'Tuul River Wraith', sprite: 'wraith', level: 5, desc: 'Follows the current, even under ice.',
    stats: s(99, 16, 8, 26, 13, 0.1), affinity: { water: 0, ice: 0.4, lightning: 1.7, light: 1.4 }, immune: ['poison', 'freeze'],
    pattern: [{ skill: 'e_chill', weight: 3 }, { skill: 'e_flood', weight: 1 }],
    xp: 38, gold: 24, loot: [{ item: 'ether', chance: 0.12 }], steal: 'ether',
  },
  {
    id: 'frostSpirit', name: 'Frozen Khüree Spirit', sprite: 'frost', level: 5, desc: 'It wears the shape of a winter the city forgot.',
    stats: s(105, 15, 9, 29, 12, 0.06), affinity: { ice: -0.5, fire: 1.8, water: 0.5 }, immune: ['freeze'],
    pattern: [{ skill: 'e_chill', weight: 2 }, { skill: 'e_blizzard', weight: 2 }],
    xp: 40, gold: 26, loot: [{ item: 'suuteiTsai', chance: 0.3 }], steal: 'emberRing',
  },
  {
    id: 'knight', name: 'Forgotten Knight', sprite: 'knight', level: 6, desc: 'Still at its post. Cannot recall why.',
    stats: s(161, 42, 15, 12, 12, 0.02), affinity: { lightning: 1.6, dark: 0.6, light: 1.3 }, immune: ['poison', 'sleep'],
    pattern: [{ skill: 'e_slash', weight: 3 }, { skill: 'e_oath', weight: 1 }],
    xp: 52, gold: 34, loot: [{ item: 'oldCoin', chance: 0.15 }, { item: 'healingPotion', chance: 0.1 }], steal: 'oldCoin',
  },
  {
    id: 'scribe', name: 'Corrupted Scribe', sprite: 'scribe', level: 6, desc: 'It writes what it wishes had happened.',
    stats: s(108, 17, 8, 35, 14, 0.06), affinity: { light: 1.6, wind: 1.4, fire: 0.6 },
    pattern: [{ skill: 'e_fireLine', weight: 3 }, { skill: 'e_poisonPen', weight: 2 }, { skill: 'e_mend', weight: 3, when: 'hurt' }],
    xp: 50, gold: 36, loot: [{ item: 'ether', chance: 0.15 }], steal: 'ether',
  },
  {
    id: 'stoneGuardian', name: 'Ancient Stone Guardian', sprite: 'golem', level: 7, desc: 'Slow. It raises its arm a full breath before it falls.',
    stats: s(229, 41, 18, 10, 9, 0), affinity: { water: 1.5, wind: 1.4, earth: 0.3, fire: 0.6, lightning: 0.6 }, immune: ['poison', 'burn', 'sleep', 'confusion'],
    pattern: [{ skill: 'e_fist', weight: 1 }],
    charge: { skill: 'e_slam', every: 3, warn: 'The Guardian raises a stone arm. Defend!' },
    xp: 74, gold: 48, loot: [{ item: 'oldCoin', chance: 0.25 }], steal: 'healingPotion',
  },
  {
    id: 'shade', name: 'Shadow of the Steppe', sprite: 'shade', level: 6, desc: 'The dark between two campfires.',
    stats: s(114, 26, 7, 35, 16, 0.12), affinity: { dark: -0.5, light: 1.8, fire: 1.3 }, immune: ['blind'],
    pattern: [{ skill: 'e_shade', weight: 3 }, { skill: 'e_drain', weight: 2 }],
    xp: 48, gold: 30, loot: [{ item: 'phoenixFeather', chance: 0.07 }], steal: 'phoenixFeather',
  },
  {
    id: 'printerGolem', name: 'Printer Golem', sprite: 'printer', level: 5, boss: true, desc: 'PC LOAD LETTER, it screams, in a language older than letters.',
    stats: s(551, 36, 14, 25, 10, 0), affinity: { lightning: 1.6, water: 1.5, earth: 0.7 }, immune: ['poison', 'sleep', 'stun', 'freeze'],
    pattern: [{ skill: 'e_papercut', weight: 3 }, { skill: 'e_jam', weight: 2 }, { skill: 'e_toner', weight: 2 }],
    charge: { skill: 'e_chomp', every: 4, warn: 'Something inside begins to warm up...' },
    xp: 130, gold: 180, loot: [{ item: 'mechKeyboard', chance: 1 }], steal: 'energyDrink',
  },
  {
    id: 'registrar', name: 'The Blank Registrar', sprite: 'registrar', level: 5, boss: true, desc: 'It has no face. It has struck its own out.',
    stats: s(544, 30, 11, 25, 11, 0.03), affinity: { light: 1.6, fire: 1.2, dark: 0.3 },
    immune: ['poison', 'sleep', 'stun', 'freeze', 'confusion', 'silence'],
    pattern: [{ skill: 'b_strike', weight: 3 }, { skill: 'b_blot', weight: 2 }, { skill: 'b_unname', weight: 1 }],
    phases: [{
      below: 0.5, warn: '“You are not on the list. There is no list.” Ink climbs the walls.',
      pattern: [{ skill: 'b_strike', weight: 2 }, { skill: 'b_blot', weight: 2 }, { skill: 'b_unname', weight: 2 }],
      charge: { skill: 'b_redact', every: 4, warn: 'The Registrar lifts its pen over every name at once. Defend!' },
    }],
    xp: 240, gold: 260, loot: [{ item: 'phoenixFeather', chance: 1 }], steal: 'auditorRobe',
  },
  {
    id: 'sentinel', name: 'Forgotten Khan’s Sentinel', sprite: 'sentinel', level: 9, boss: true, desc: 'A door that learned to fight.',
    stats: s(1386, 44, 17, 34, 13, 0.02), affinity: { dark: 0.5 },
    immune: ['poison', 'sleep', 'stun', 'freeze', 'confusion', 'silence', 'paralysis'],
    pattern: [{ skill: 'b_glaive', weight: 3 }, { skill: 'b_sweep', weight: 2 }],
    stances: [
      { name: 'Ember', warn: 'Its runes burn red. Heat pours off the stone.', affinity: { fire: -0.5, ice: 1.8, water: 1.6 } },
      { name: 'Frost', warn: 'Its runes turn blue. Frost creeps along the blade.', affinity: { ice: -0.5, water: 0.3, fire: 1.8, lightning: 1.5 } },
      { name: 'Hollow', warn: 'Its runes go black. The light bends toward it.', affinity: { dark: -0.5, light: 1.8, wind: 1.4 } },
    ],
    stanceTurns: 3,
    phases: [
      { below: 0.6, warn: '“I kept this door through two winters without a sun. Show me why it should open.”', pattern: [{ skill: 'b_glaive', weight: 3 }, { skill: 'b_sweep', weight: 2 }, { skill: 'b_frostfire', weight: 2 }, { skill: 'b_guard', weight: 1 }], useStances: true, charge: { skill: 'b_verdict', every: 5, warn: 'The Sentinel plants its feet and draws the glaive all the way back. Defend!' } },
      { below: 0.25, warn: 'The armour cracks. Behind it there is only light, and a very old tiredness.', pattern: [{ skill: 'b_glaive', weight: 3 }, { skill: 'b_sweep', weight: 3 }, { skill: 'b_frostfire', weight: 2 }], grant: [{ status: 'spdUp', turns: 99 }], useStances: true, charge: { skill: 'b_verdict', every: 4, warn: 'The Sentinel plants its feet and draws the glaive all the way back. Defend!' } },
    ],
    xp: 700, gold: 800, loot: [{ item: 'phoenixFeather', chance: 1 }], steal: 'legendaryLedger',
  },
];

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));

const enc: EncounterDef[] = [
  { id: 'tutorial', enemies: ['goblin', 'goblin'], canEscape: false },
  { id: 'arch1', enemies: ['goblin', 'wisp'] },
  { id: 'arch2', enemies: ['wisp', 'wisp'] },
  { id: 'arch3', enemies: ['goblin', 'goblin', 'wisp'] },
  { id: 'arch4', enemies: ['slime', 'goblin'] },
  { id: 'arch5', enemies: ['slime', 'wisp'] },
  { id: 'mimic', enemies: ['mimic'], canEscape: false },
  { id: 'printer', enemies: ['printerGolem'], music: 'boss', canEscape: false },
  { id: 'registrar', enemies: ['registrar'], music: 'boss', canEscape: false },
  { id: 'wolves', enemies: ['wolf', 'wolf', 'wolf'] },
  { id: 'wolfPack', enemies: ['wolf', 'wolf', 'wolf', 'wolf'], canEscape: false },
  { id: 'river1', enemies: ['riverWraith', 'wolf', 'wolf'] },
  { id: 'river2', enemies: ['riverWraith', 'frostSpirit', 'riverWraith'] },
  { id: 'ambush', enemies: ['frostSpirit', 'shade', 'frostSpirit'], canEscape: false },
  { id: 'ruin1', enemies: ['knight', 'scribe', 'shade'] },
  { id: 'ruin2', enemies: ['shade', 'shade', 'wisp', 'wisp'] },
  { id: 'ruin3', enemies: ['stoneGuardian', 'knight'] },
  { id: 'ruin4', enemies: ['knight', 'knight', 'scribe'] },
  { id: 'ruin5', enemies: ['scribe', 'shade', 'shade'] },
  { id: 'ruin6', enemies: ['stoneGuardian', 'scribe', 'knight'] },
  { id: 'sentinel', enemies: ['sentinel'], music: 'finalBoss', canEscape: false },
];
export const ENCOUNTERS: Record<string, EncounterDef> = Object.fromEntries(enc.map((e) => [e.id, e]));
