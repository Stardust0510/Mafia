import type { ClassDef, ClassId, SkillNode, Stats } from '../../core/types';

const stats = (hp: number, mp: number, atk: number, def: number, mag: number, spd: number, crit: number, acc: number, eva: number): Stats => ({
  hp, mp, atk, def, mag, spd, crit, acc, eva,
});
const grow = (hp: number, mp: number, atk: number, def: number, mag: number, spd: number) => ({ hp, mp, atk, def, mag, spd });
/** Tree of four: two early branches, a middle node, and a capstone needing the middle one. */
const tree = (a: string, b: string, mid: string, cap?: string): SkillNode[] => [
  { skill: a, cost: 1, level: 2 },
  { skill: b, cost: 1, level: 3 },
  { skill: mid, cost: 2, level: 4, requires: [a] },
  ...(cap ? [{ skill: cap, cost: 3, level: 6, requires: [b, mid] }] : []),
];

const list: ClassDef[] = [
  {
    id: 'warrior', name: 'Warrior', tagline: 'The wall that hits back', starter: true,
    desc: 'High HP and heavy blows. Holds the front line.',
    base: stats(78, 16, 15, 12, 5, 9, 0.06, 0.94, 0.03), growth: grow(13, 2, 2.6, 2.1, 0.6, 0.6),
    startSkills: ['powerStrike'], tree: tree('cleave', 'ironStance', 'shieldBash', 'earthsplitter'),
    kits: [
      { name: 'Vanguard', equip: { weapon: 'ironSabre', armor: 'paddedDeel' }, items: { buuz: 2 } },
      { name: 'Bulwark', equip: { weapon: 'letterOpener', armor: 'scaleVest' }, items: { buuz: 3 } },
    ],
  },
  {
    id: 'mage', name: 'Mage', tagline: 'Four elements, one answer each', starter: true,
    desc: 'Strong elemental magic and deep MP, but thin robes.',
    base: stats(50, 38, 6, 6, 16, 10, 0.04, 0.95, 0.05), growth: grow(7, 5, 0.7, 1.1, 2.8, 0.8),
    startSkills: ['ember', 'frost'], tree: tree('spark', 'tide', 'hush', 'firestorm'),
    kits: [
      { name: 'Scholar', equip: { weapon: 'willowStaff', armor: 'paddedDeel' }, items: { suuteiTsai: 3 } },
      { name: 'Alchemist', equip: { weapon: 'goldenCalculator', armor: 'corporateSuit' }, items: { suuteiTsai: 1, energyDrink: 2 } },
    ],
  },
  {
    id: 'rogue', name: 'Rogue', tagline: 'Already behind you', starter: true,
    desc: 'Fast, precise and light-fingered. Crits and debuffs.',
    base: stats(58, 20, 13, 7, 7, 14, 0.16, 0.97, 0.1), growth: grow(9, 2.5, 2.3, 1.3, 0.9, 1.3),
    startSkills: ['quickCut', 'pilfer'], tree: tree('venomEdge', 'vanish', 'hobble', 'thousandCuts'),
    kits: [
      { name: 'Shadow', equip: { weapon: 'letterOpener', armor: 'corporateSuit' }, items: { buuz: 2 } },
      { name: 'Scout', equip: { weapon: 'letterOpener', armor: 'paddedDeel', accessory: 'windCharm' }, items: { buuz: 1 } },
    ],
  },
  {
    id: 'paladin', name: 'Paladin', tagline: 'Stands so others can', starter: true,
    desc: 'Balanced arms, healing and light.',
    base: stats(68, 24, 12, 11, 10, 9, 0.05, 0.95, 0.03), growth: grow(11, 3, 2, 1.9, 1.7, 0.6),
    startSkills: ['mend'], tree: tree('holyBlade', 'aegis', 'purify', 'dawnbreak'),
    kits: [
      { name: 'Oathkeeper', equip: { weapon: 'ironSabre', armor: 'paddedDeel' }, items: { buuz: 2 } },
      { name: 'Guardian', equip: { weapon: 'letterOpener', armor: 'scaleVest' }, items: { suuteiTsai: 2 } },
    ],
  },
  {
    id: 'ranger', name: 'Ranger', tagline: 'Measures twice, shoots once', starter: false,
    desc: 'Accurate bow work and wind-element shots.',
    base: stats(60, 22, 14, 8, 8, 13, 0.12, 1.02, 0.08), growth: grow(9, 2.6, 2.4, 1.4, 1, 1.1),
    startSkills: ['aimedShot', 'galeArrow'], tree: tree('hobble', 'arrowRain', 'venomEdge', 'thousandCuts'), kits: [],
  },
  {
    id: 'summoner', name: 'Summoner', tagline: 'Never truly alone', starter: false,
    desc: 'Calls spirits of storm, stone and hearth.',
    base: stats(52, 42, 6, 7, 15, 9, 0.04, 0.95, 0.04), growth: grow(7.5, 5.4, 0.7, 1.2, 2.6, 0.7),
    startSkills: ['callStorm', 'callStag'], tree: tree('callHearth', 'discord', 'hush', 'callNight'), kits: [],
  },
  {
    id: 'bard', name: 'Bard', tagline: 'Keeps the tempo', starter: false,
    desc: 'Songs that lift allies and unravel foes.',
    base: stats(58, 34, 10, 8, 12, 12, 0.07, 0.96, 0.07), growth: grow(9, 4, 1.5, 1.4, 2, 1),
    startSkills: ['warSong', 'discord'], tree: tree('lullaby', 'gallop', 'soothe', 'elementalFusion'), kits: [],
  },
  {
    id: 'darkKnight', name: 'Dark Knight', tagline: 'Pays in advance', starter: false,
    desc: 'Trades HP for devastating dark strikes.',
    base: stats(82, 18, 17, 10, 9, 9, 0.08, 0.94, 0.02), growth: grow(13.5, 2, 2.9, 1.7, 1.2, 0.6),
    startSkills: ['bloodPrice', 'drainBlade'], tree: tree('dread', 'cleave', 'impale', 'eclipse'), kits: [],
  },
  {
    id: 'dragoon', name: 'Dragoon', tagline: 'Comes down hard', starter: false,
    desc: 'Lance fighter who breaks Defense and leaps.',
    base: stats(70, 18, 15, 10, 6, 11, 0.08, 0.96, 0.05), growth: grow(11.5, 2.2, 2.6, 1.8, 0.8, 0.9),
    startSkills: ['impale', 'jump'], tree: tree('iceLance', 'shieldBash', 'cleave', 'dragonDive'), kits: [],
  },
  {
    id: 'sage', name: 'Sage', tagline: 'Remembers everyone', starter: false,
    desc: 'Party healing, revival and light magic.',
    base: stats(56, 40, 6, 8, 14, 10, 0.04, 0.95, 0.05), growth: grow(8.5, 5, 0.7, 1.4, 2.4, 0.8),
    startSkills: ['mend', 'radiance'], tree: tree('soothe', 'recall', 'purify', 'dawnbreak'), kits: [],
  },
];

export const CLASSES = Object.fromEntries(list.map((c) => [c.id, c])) as Record<ClassId, ClassDef>;
