/** Shared vocabulary of the rules layer. Nothing in here may import Phaser or React. */

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Season = 'autumn' | 'winter' | 'spring' | 'summer';
export type FactionId = 'mainOffice' | 'agency';

export type Stat = 'hp' | 'mp' | 'atk' | 'def' | 'mag' | 'spd' | 'crit' | 'acc' | 'eva';
export type Stats = Record<Stat, number>;

export const ELEMENTS = ['fire', 'water', 'wind', 'earth', 'lightning', 'ice', 'light', 'dark'] as const;
export type Element = (typeof ELEMENTS)[number] | 'none';

export const AILMENTS = [
  'poison',
  'burn',
  'freeze',
  'paralysis',
  'silence',
  'sleep',
  'confusion',
  'blind',
  'stun',
] as const;
export const BOONS = ['atkUp', 'defUp', 'magUp', 'spdUp', 'regen', 'stealth', 'atkDown', 'defDown', 'spdDown'] as const;
export type StatusId = (typeof AILMENTS)[number] | (typeof BOONS)[number];

export type ClassId =
  'warrior' | 'mage' | 'rogue' | 'paladin' | 'ranger' | 'summoner' | 'bard' | 'darkKnight' | 'dragoon' | 'sage';

export type TargetKind = 'enemy' | 'enemies' | 'ally' | 'allies' | 'self';

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  /** 'physical' uses ATK; 'magic' uses MAG and is blocked by Silence; 'heal'/'support' never roll to hit. */
  kind: 'physical' | 'magic' | 'heal' | 'support';
  element?: Element;
  power: number;
  mp: number;
  target: TargetKind;
  hits?: number;
  accBonus?: number;
  critBonus?: number;
  inflict?: { status: StatusId; chance: number; turns: number }[];
  grant?: { status: StatusId; turns: number }[];
  /** Fraction of damage returned to the user as HP. */
  drain?: number;
  /** Fraction of the user's max HP paid to use it. */
  hpCost?: number;
  revive?: boolean;
  cleanse?: boolean;
  steal?: boolean;
  /** Restores MP to the target instead of HP. */
  mpHeal?: number;
  /** >1 makes the user act again later, <1 sooner. */
  delay?: number;
}

export interface SkillNode {
  skill: string;
  cost: number;
  level: number;
  requires?: string[];
}

export interface ClassDef {
  id: ClassId;
  name: string;
  tagline: string;
  desc: string;
  starter: boolean;
  base: Stats;
  growth: Record<'hp' | 'mp' | 'atk' | 'def' | 'mag' | 'spd', number>;
  startSkills: string[];
  tree: SkillNode[];
  /** Two starting kits offered at character creation. */
  kits: { name: string; equip: Partial<Record<EquipSlot, string>>; items: Record<string, number> }[];
}

export type EquipSlot = 'weapon' | 'armor' | 'accessory';
export type ItemCategory = EquipSlot | 'consumable' | 'quest' | 'collectible';

export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  category: ItemCategory;
  price: number;
  stats?: Partial<Stats>;
  element?: Element;
  resist?: Partial<Record<Element, number>>;
  immune?: StatusId[];
  classes?: ClassId[];
  use?: {
    hp?: number;
    mp?: number;
    hpPct?: number;
    revive?: number;
    cure?: StatusId[] | 'all';
    grant?: { status: StatusId; turns: number }[];
  };
}

export interface Look {
  skin: number;
  hair: 'short' | 'long' | 'bun' | 'braids' | 'spiky' | 'bald' | 'bob';
  hairColor: number;
  outfit: 'suit' | 'deel' | 'robe' | 'armor' | 'casual' | 'coat';
  color: number;
  trim: number;
  hat?: 'hood' | 'fur' | 'helm' | 'circlet';
  glasses?: boolean;
  beard?: boolean;
}

/** One record in roster.json. Unknown facts stay null — the game never fills them in. */
export interface EmployeeRecord {
  id: string;
  realName: string;
  preferredName: string | null;
  organization: FactionId | null;
  jobTitle: string;
  department: string | null;
  personality: string | null;
  traits: string[];
  strengths: string[];
  classId: ClassId | null;
  combatRole: string | null;
  fantasyIdentity: string | null;
  look: Look | null;
  dialogueStyle: string | null;
  backstory: string | null;
  abilities: string[];
  specialSkill: string | null;
  relationships: {
    with: string;
    kind: 'friendship' | 'respect' | 'rivalry' | 'mentorship' | 'trust' | 'disagreement' | 'loyalty';
    note?: string;
  }[];
  recruitable: boolean;
  personalQuests: string[];
  /** Approved lines, spoken by this person when they are placed on a map. */
  lines: string[];
  /** Puts the person on a map without giving them a story role. */
  placement: { map: string; x: number; y: number; dir?: Dir } | null;
  /** True for the shipped fictional stand-ins. */
  isPlaceholder?: boolean;
}

export type Cond =
  | { flag: string; is?: string | number | boolean }
  | { item: string; n?: number }
  | { kills: string; n: number }
  | { quest: string; status: 'active' | 'done' | 'none' }
  | { visited: string }
  | { rep: FactionId; min?: number; max?: number }
  | { rel: string; min: number }
  | { inParty: string }
  | { recruited: string }
  | { chapter: number }
  | { level: number }
  | { season: Season }
  | { gold: number }
  | { all: Cond[] }
  | { any: Cond[] }
  | { not: Cond };

/** Data-driven event script. A script is a list of steps run in order by core/interpreter.ts. */
export type Step =
  | { say: string; text: string }
  | { narrate: string }
  | { ask: string; who?: string; options: { text: string; if?: Cond; then: Step[] }[] }
  | { if: Cond; then: Step[]; else?: Step[] }
  | { flag: string; to?: string | number | boolean }
  | { quest: string }
  | { give: string; n?: number }
  | { take: string; n?: number }
  | { gold: number }
  | { rep: FactionId; by: number }
  | { rel: string; by: number }
  | { recruit: string }
  | { battle: string }
  | { warp: string; x: number; y: number; dir?: Dir }
  | { chapter: number; title: string; sub: string }
  | { season: Season }
  | { heal: true }
  | { shop: string }
  | { fx: 'shake' | 'flash' | 'dark' | 'light' | 'chime' | 'rumble' }
  | { music: string | null }
  | { run: string }
  | { setClass: ClassId }
  | { checkpoint: true }
  | { resetBlocks: true }
  | { ending: string };

export interface QuestDef {
  id: string;
  title: string;
  desc: string;
  type: 'main' | 'side' | 'character' | 'faction' | 'hidden' | 'repeatable';
  giver: string;
  prereq?: Cond;
  /** Completed in order; the quest finishes when the last one is met. */
  stages: { text: string; done: Cond }[];
  rewards: {
    xp?: number;
    gold?: number;
    items?: Record<string, number>;
    rep?: Partial<Record<FactionId, number>>;
    rel?: Record<string, number>;
  };
  /** Consequences beyond the reward. */
  onComplete?: Step[];
}

export interface EnemyDef {
  id: string;
  name: string;
  desc: string;
  sprite: string;
  level: number;
  stats: Stats;
  /** Damage multipliers; 0 is immune and a negative number heals. */
  affinity: Partial<Record<Element, number>>;
  immune?: StatusId[];
  pattern: { skill: string; weight: number; when?: 'hurt' | 'opening' | 'alone' }[];
  /** Telegraphed heavy attack: announced one turn, unleashed the next. */
  charge?: { skill: string; every: number; warn: string };
  /** Elemental stances rotated through every `stanceTurns` of the enemy's own turns. */
  stances?: { name: string; warn: string; affinity: Partial<Record<Element, number>> }[];
  stanceTurns?: number;
  phases?: {
    below: number;
    warn: string;
    pattern: EnemyDef['pattern'];
    grant?: { status: StatusId; turns: number }[];
    charge?: EnemyDef['charge'];
    useStances?: boolean;
  }[];
  boss?: boolean;
  xp: number;
  gold: number;
  loot: { item: string; chance: number }[];
  steal?: string;
}

export interface EncounterDef {
  id: string;
  enemies: string[];
  music?: string;
  backdrop?: string;
  canEscape?: boolean;
}

export type TileId = string;

export type PaintOp =
  | { t: TileId; x: number; y: number; w: number; h: number }
  | { scatter: TileId; on: TileId; x: number; y: number; w: number; h: number; chance: number };

export interface MapDef {
  id: string;
  name: string;
  theme: 'city' | 'office' | 'agency' | 'cozy' | 'basement' | 'ruin';
  music: string;
  outdoors?: boolean;
  /** Named areas inside a map, with their own music. */
  zones?: { x: number; y: number; w: number; h: number; name: string; music?: string }[];
  /** Darkness 0..1 drawn over the map, with a light around the party. */
  dark?: number;
  size?: [number, number];
  fill?: TileId;
  paint?: PaintOp[];
  /** ASCII layout for interiors; see TILE_CHARS in world/tiles.ts. */
  rows?: string[];
  structures?: { kind: string; x: number; y: number; w: number; h: number; label?: string }[];
  props?: PropDef[];
  npcs?: NpcDef[];
  exits?: {
    x: number;
    y: number;
    w?: number;
    h?: number;
    to: string;
    tx: number;
    ty: number;
    dir: Dir;
    if?: Cond;
    locked?: Step[];
  }[];
  triggers?: { x: number; y: number; w?: number; h?: number; if?: Cond; once?: string; script: Step[] }[];
  chests?: {
    id: string;
    x: number;
    y: number;
    item?: string;
    n?: number;
    gold?: number;
    hidden?: boolean;
    if?: Cond;
  }[];
  encounters?: { x: number; y: number; w: number; h: number; rate: number; table: string[]; if?: Cond }[];
  /** Pushable blocks and the plates they hold down. All plates held sets the flag. */
  blocks?: { id: string; x: number; y: number }[];
  plates?: { x: number; y: number }[];
  platesFlag?: string;
  platesScript?: Step[];
  traffic?: { y: number; dir: 'left' | 'right'; speed: number; count: number }[];
  battleBackdrop: string;
}

export interface PropDef {
  kind: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  walkable?: boolean;
  if?: Cond;
  script?: Step[];
}

export interface NpcDef {
  /** 'role:<storyRole>' for the cast, or an id from data/characters/citizens.ts. */
  who: string;
  x: number;
  y: number;
  dir?: Dir;
  if?: Cond;
  wander?: number;
  patrol?: [number, number][];
  script: Step[];
}

export interface CharacterState {
  id: string;
  classId: ClassId;
  level: number;
  xp: number;
  sp: number;
  hp: number;
  mp: number;
  skills: string[];
  equip: Record<EquipSlot, string | null>;
}

export interface HeroProfile {
  name: string;
  presentation: 'feminine' | 'masculine' | 'neutral';
  look: Look;
}

export interface GameState {
  version: number;
  hero: HeroProfile;
  chars: Record<string, CharacterState>;
  /** Active party, leader first, at most four. Everyone else in `chars` is in reserve. */
  party: string[];
  inventory: Record<string, number>;
  gold: number;
  flags: Record<string, string | number | boolean>;
  quests: Record<string, { status: 'active' | 'done'; stage: number }>;
  rep: Record<FactionId, number>;
  rel: Record<string, number>;
  kills: Record<string, number>;
  chapter: number;
  season: Season;
  map: string;
  x: number;
  y: number;
  dir: Dir;
  visited: string[];
  blocks: Record<string, [number, number]>;
  seed: number;
  steps: number;
  playMs: number;
  ending: string | null;
}
