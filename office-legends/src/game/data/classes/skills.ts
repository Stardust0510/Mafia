import type { SkillDef } from '../../core/types';

const list: SkillDef[] = [
  // Everyone
  { id: 'attack', name: 'Attack', desc: 'Strike with the equipped weapon.', kind: 'physical', power: 1, mp: 0, target: 'enemy' },

  // Warrior
  { id: 'powerStrike', name: 'Power Strike', desc: 'A heavy blow that takes a moment to recover from.', kind: 'physical', power: 1.75, mp: 4, target: 'enemy', delay: 1.2 },
  { id: 'cleave', name: 'Cleave', desc: 'Sweep every enemy.', kind: 'physical', power: 0.95, mp: 6, target: 'enemies' },
  { id: 'ironStance', name: 'Iron Stance', desc: 'Raise Defense and slowly recover HP.', kind: 'support', power: 0, mp: 5, target: 'self', grant: [{ status: 'defUp', turns: 4 }, { status: 'regen', turns: 4 }] },
  { id: 'shieldBash', name: 'Shield Bash', desc: 'Strike with a good chance to stun.', kind: 'physical', power: 1.05, mp: 5, target: 'enemy', inflict: [{ status: 'stun', chance: 0.6, turns: 1 }] },
  { id: 'earthsplitter', name: 'Earthsplitter', desc: 'Earth-element blow to all enemies.', kind: 'physical', element: 'earth', power: 1.45, mp: 12, target: 'enemies' },

  // Mage
  { id: 'ember', name: 'Ember', desc: 'Fire magic. May burn.', kind: 'magic', element: 'fire', power: 1.35, mp: 4, target: 'enemy', inflict: [{ status: 'burn', chance: 0.25, turns: 3 }] },
  { id: 'frost', name: 'Frost', desc: 'Ice magic. May freeze.', kind: 'magic', element: 'ice', power: 1.3, mp: 4, target: 'enemy', inflict: [{ status: 'freeze', chance: 0.18, turns: 1 }] },
  { id: 'spark', name: 'Spark', desc: 'Lightning magic. May paralyse.', kind: 'magic', element: 'lightning', power: 1.3, mp: 4, target: 'enemy', inflict: [{ status: 'paralysis', chance: 0.2, turns: 3 }] },
  { id: 'tide', name: 'Tide', desc: 'Water magic that washes over every enemy.', kind: 'magic', element: 'water', power: 1.0, mp: 8, target: 'enemies' },
  { id: 'firestorm', name: 'Firestorm', desc: 'Fire engulfs every enemy.', kind: 'magic', element: 'fire', power: 1.5, mp: 14, target: 'enemies', inflict: [{ status: 'burn', chance: 0.35, turns: 3 }] },

  // Rogue
  { id: 'quickCut', name: 'Quick Cut', desc: 'A fast strike. The user acts again soon.', kind: 'physical', power: 0.95, mp: 3, target: 'enemy', critBonus: 0.15, delay: 0.6 },
  { id: 'pilfer', name: 'Pilfer', desc: 'Strike and try to steal an item.', kind: 'physical', power: 0.7, mp: 2, target: 'enemy', steal: true },
  { id: 'venomEdge', name: 'Venom Edge', desc: 'Poison and weaken Defense.', kind: 'physical', power: 1.0, mp: 5, target: 'enemy', inflict: [{ status: 'poison', chance: 0.75, turns: 4 }, { status: 'defDown', chance: 0.6, turns: 3 }] },
  { id: 'vanish', name: 'Vanish', desc: 'Become hard to hit; the next blow always crits.', kind: 'support', power: 0, mp: 5, target: 'self', grant: [{ status: 'stealth', turns: 3 }] },
  { id: 'thousandCuts', name: 'Thousand Cuts', desc: 'Four rapid strikes on one enemy.', kind: 'physical', power: 0.62, mp: 12, target: 'enemy', hits: 4, critBonus: 0.15 },

  // Paladin
  { id: 'mend', name: 'Mend', desc: 'Restore HP to one ally.', kind: 'heal', power: 1.9, mp: 5, target: 'ally' },
  { id: 'holyBlade', name: 'Holy Blade', desc: 'Light-element strike.', kind: 'physical', element: 'light', power: 1.45, mp: 5, target: 'enemy' },
  { id: 'aegis', name: 'Aegis', desc: "Raise the whole party's Defense.", kind: 'support', power: 0, mp: 9, target: 'allies', grant: [{ status: 'defUp', turns: 4 }] },
  { id: 'purify', name: 'Purify', desc: 'Heal one ally and remove every ailment.', kind: 'heal', power: 1.2, mp: 6, target: 'ally', cleanse: true },
  { id: 'dawnbreak', name: 'Dawnbreak', desc: 'Light engulfs every enemy.', kind: 'magic', element: 'light', power: 1.7, mp: 14, target: 'enemies' },

  // Ranger
  { id: 'aimedShot', name: 'Aimed Shot', desc: 'Never rushed, rarely missed.', kind: 'physical', power: 1.4, mp: 4, target: 'enemy', accBonus: 0.3, critBonus: 0.2 },
  { id: 'galeArrow', name: 'Gale Arrow', desc: 'Wind-element shot.', kind: 'physical', element: 'wind', power: 1.35, mp: 4, target: 'enemy' },
  { id: 'arrowRain', name: 'Arrow Rain', desc: 'Volley over every enemy.', kind: 'physical', power: 0.95, mp: 8, target: 'enemies' },
  { id: 'hobble', name: 'Hobble', desc: 'Strike low, slowing the target.', kind: 'physical', power: 0.9, mp: 4, target: 'enemy', inflict: [{ status: 'spdDown', chance: 0.85, turns: 4 }] },

  // Summoner
  { id: 'callStorm', name: 'Call Storm-Bird', desc: 'A spirit bird strikes all with lightning.', kind: 'magic', element: 'lightning', power: 1.25, mp: 10, target: 'enemies', inflict: [{ status: 'paralysis', chance: 0.2, turns: 2 }] },
  { id: 'callStag', name: 'Call Stone Stag', desc: 'Earth spirit charges one enemy.', kind: 'magic', element: 'earth', power: 1.6, mp: 7, target: 'enemy' },
  { id: 'callHearth', name: 'Call Hearth-Spirit', desc: 'The hearth warms and mends the party.', kind: 'heal', power: 1.1, mp: 11, target: 'allies' },
  { id: 'callNight', name: 'Call Night-Rider', desc: 'A dark rider sweeps the field.', kind: 'magic', element: 'dark', power: 1.65, mp: 15, target: 'enemies' },

  // Bard
  { id: 'warSong', name: 'War Song', desc: "Raise the party's Attack and Magic.", kind: 'support', power: 0, mp: 9, target: 'allies', grant: [{ status: 'atkUp', turns: 4 }, { status: 'magUp', turns: 4 }] },
  { id: 'lullaby', name: 'Lullaby', desc: 'May put every enemy to sleep.', kind: 'support', power: 0, mp: 8, target: 'enemies', inflict: [{ status: 'sleep', chance: 0.55, turns: 3 }] },
  { id: 'gallop', name: 'Gallop', desc: "Raise the party's Speed.", kind: 'support', power: 0, mp: 10, target: 'allies', grant: [{ status: 'spdUp', turns: 4 }] },
  { id: 'discord', name: 'Discord', desc: 'Jarring magic. May confuse.', kind: 'magic', power: 1.2, mp: 6, target: 'enemy', inflict: [{ status: 'confusion', chance: 0.5, turns: 2 }] },

  // Dark Knight
  { id: 'bloodPrice', name: 'Blood Price', desc: 'Pay 12% of max HP for a dark blow.', kind: 'physical', element: 'dark', power: 2.1, mp: 0, hpCost: 0.12, target: 'enemy' },
  { id: 'drainBlade', name: 'Drain Blade', desc: 'Steal HP with each cut.', kind: 'physical', element: 'dark', power: 1.2, mp: 6, target: 'enemy', drain: 0.6 },
  { id: 'dread', name: 'Dread', desc: 'Lower the Attack of every enemy.', kind: 'support', power: 0, mp: 6, target: 'enemies', inflict: [{ status: 'atkDown', chance: 0.85, turns: 4 }] },
  { id: 'eclipse', name: 'Eclipse', desc: 'Darkness falls on every enemy.', kind: 'physical', element: 'dark', power: 1.5, mp: 12, target: 'enemies', inflict: [{ status: 'blind', chance: 0.4, turns: 3 }] },

  // Dragoon
  { id: 'jump', name: 'Sky Lance', desc: 'Leap and strike with full weight.', kind: 'physical', power: 1.95, mp: 6, target: 'enemy', delay: 1.35 },
  { id: 'iceLance', name: 'Ice Lance', desc: 'Ice-element thrust.', kind: 'physical', element: 'ice', power: 1.4, mp: 5, target: 'enemy', inflict: [{ status: 'freeze', chance: 0.2, turns: 1 }] },
  { id: 'impale', name: 'Impale', desc: 'Thrust that breaks Defense.', kind: 'physical', power: 1.2, mp: 5, target: 'enemy', inflict: [{ status: 'defDown', chance: 0.8, turns: 4 }] },
  { id: 'dragonDive', name: 'Dragon Dive', desc: 'Fire-element impact on every enemy.', kind: 'physical', element: 'fire', power: 1.5, mp: 13, target: 'enemies' },

  // Sage
  { id: 'soothe', name: 'Soothe', desc: 'Restore HP to the whole party.', kind: 'heal', power: 1.05, mp: 9, target: 'allies' },
  { id: 'radiance', name: 'Radiance', desc: 'Light magic.', kind: 'magic', element: 'light', power: 1.35, mp: 5, target: 'enemy' },
  { id: 'recall', name: 'Recall', desc: 'Bring back a fallen ally.', kind: 'heal', power: 1.4, mp: 13, target: 'ally', revive: true },
  { id: 'hush', name: 'Hush', desc: 'Seal the magic of every enemy.', kind: 'support', power: 0, mp: 6, target: 'enemies', inflict: [{ status: 'silence', chance: 0.7, turns: 3 }] },

  // Combination skills
  { id: 'dualStrike', name: 'Dual Strike', desc: 'Two friends, one opening.', kind: 'physical', power: 1.5, mp: 7, target: 'enemy', hits: 2, critBonus: 0.2 },
  { id: 'arcaneShield', name: 'Arcane Shield', desc: 'Heal and ward the whole party.', kind: 'heal', power: 0.9, mp: 9, target: 'allies', grant: [{ status: 'defUp', turns: 4 }, { status: 'regen', turns: 3 }] },
  { id: 'elementalFusion', name: 'Elemental Fusion', desc: 'Fused lightning over every enemy.', kind: 'magic', element: 'lightning', power: 2.0, mp: 11, target: 'enemies' },
  { id: 'royalCommand', name: 'Royal Command', desc: "Raise the party's Attack, Magic and Speed.", kind: 'support', power: 0, mp: 10, target: 'allies', grant: [{ status: 'atkUp', turns: 4 }, { status: 'magUp', turns: 4 }, { status: 'spdUp', turns: 4 }] },

  // Enemy skills
  { id: 'e_claw', name: 'Claw', desc: '', kind: 'physical', power: 1, mp: 0, target: 'enemy' },
  { id: 'e_bite', name: 'Savage Bite', desc: '', kind: 'physical', power: 1.35, mp: 0, target: 'enemy' },
  { id: 'e_howl', name: 'Howl', desc: '', kind: 'support', power: 0, mp: 0, target: 'allies', grant: [{ status: 'atkUp', turns: 3 }] },
  { id: 'e_papercut', name: 'Paper Cut', desc: '', kind: 'physical', power: 0.6, mp: 0, target: 'enemy', hits: 2 },
  { id: 'e_ink', name: 'Ink Spray', desc: '', kind: 'magic', element: 'dark', power: 0.9, mp: 0, target: 'enemy', inflict: [{ status: 'blind', chance: 0.4, turns: 3 }] },
  { id: 'e_goo', name: 'Circular Reference', desc: '', kind: 'magic', element: 'water', power: 0.8, mp: 0, target: 'enemy', inflict: [{ status: 'confusion', chance: 0.25, turns: 2 }] },
  { id: 'e_chomp', name: 'Overdue Chomp', desc: '', kind: 'physical', power: 1.5, mp: 0, target: 'enemy' },
  { id: 'e_chill', name: 'River Chill', desc: '', kind: 'magic', element: 'ice', power: 1.1, mp: 0, target: 'enemy', inflict: [{ status: 'freeze', chance: 0.2, turns: 1 }] },
  { id: 'e_flood', name: 'Undertow', desc: '', kind: 'magic', element: 'water', power: 0.85, mp: 0, target: 'enemies' },
  { id: 'e_blizzard', name: 'White Silence', desc: '', kind: 'magic', element: 'ice', power: 0.85, mp: 0, target: 'enemies', inflict: [{ status: 'silence', chance: 0.25, turns: 2 }] },
  { id: 'e_slash', name: 'Rusted Slash', desc: '', kind: 'physical', power: 1.15, mp: 0, target: 'enemy' },
  { id: 'e_oath', name: 'Old Oath', desc: '', kind: 'support', power: 0, mp: 0, target: 'self', grant: [{ status: 'defUp', turns: 3 }] },
  { id: 'e_fireLine', name: 'Burning Line', desc: '', kind: 'magic', element: 'fire', power: 1.15, mp: 0, target: 'enemy', inflict: [{ status: 'burn', chance: 0.4, turns: 3 }] },
  { id: 'e_mend', name: 'Rewrite', desc: '', kind: 'heal', power: 1.3, mp: 0, target: 'ally' },
  { id: 'e_poisonPen', name: 'Poison Pen', desc: '', kind: 'magic', power: 0.8, mp: 0, target: 'enemy', inflict: [{ status: 'poison', chance: 0.55, turns: 3 }] },
  { id: 'e_fist', name: 'Stone Fist', desc: '', kind: 'physical', element: 'earth', power: 1.1, mp: 0, target: 'enemy' },
  { id: 'e_slam', name: 'Avalanche', desc: '', kind: 'physical', element: 'earth', power: 2.4, mp: 0, target: 'enemy', accBonus: 0.3 },
  { id: 'e_shade', name: 'Shade Lash', desc: '', kind: 'magic', element: 'dark', power: 1.1, mp: 0, target: 'enemy' },
  { id: 'e_drain', name: 'Drink Memory', desc: '', kind: 'magic', element: 'dark', power: 0.9, mp: 0, target: 'enemy', drain: 0.7 },
  { id: 'e_jam', name: 'Paper Jam', desc: '', kind: 'physical', power: 0.9, mp: 0, target: 'enemy', inflict: [{ status: 'stun', chance: 0.35, turns: 1 }] },
  { id: 'e_toner', name: 'Toner Cloud', desc: '', kind: 'magic', element: 'dark', power: 0.75, mp: 0, target: 'enemies', inflict: [{ status: 'blind', chance: 0.3, turns: 2 }] },
  { id: 'b_strike', name: 'Strike Out', desc: '', kind: 'physical', power: 1.15, mp: 0, target: 'enemy' },
  { id: 'b_blot', name: 'Blot', desc: '', kind: 'magic', element: 'dark', power: 0.75, mp: 0, target: 'enemies' },
  { id: 'b_unname', name: 'Unname', desc: '', kind: 'magic', element: 'dark', power: 0.9, mp: 0, target: 'enemy', inflict: [{ status: 'silence', chance: 0.6, turns: 3 }] },
  { id: 'b_redact', name: 'Redaction', desc: '', kind: 'magic', element: 'dark', power: 2.1, mp: 0, target: 'enemies', accBonus: 0.5 },
  { id: 'b_glaive', name: 'Khan’s Glaive', desc: '', kind: 'physical', power: 1.2, mp: 0, target: 'enemy' },
  { id: 'b_sweep', name: 'Rank Sweep', desc: '', kind: 'physical', power: 0.85, mp: 0, target: 'enemies' },
  { id: 'b_frostfire', name: 'Two Winters', desc: '', kind: 'magic', element: 'ice', power: 0.95, mp: 0, target: 'enemies', inflict: [{ status: 'spdDown', chance: 0.4, turns: 3 }] },
  { id: 'b_guard', name: 'Hold the Door', desc: '', kind: 'support', power: 0, mp: 0, target: 'self', grant: [{ status: 'defUp', turns: 3 }, { status: 'regen', turns: 3 }] },
  { id: 'b_verdict', name: 'Thousand-Year Verdict', desc: '', kind: 'physical', power: 2.3, mp: 0, target: 'enemies', accBonus: 0.5 },
];

export const SKILLS: Record<string, SkillDef> = Object.fromEntries(list.map((s) => [s.id, s]));

/** Pair techniques: both must be standing in the active party and the bond strong enough. */
export const COMBOS: { skill: string; members: [string, string]; rel: number }[] = [
  { skill: 'arcaneShield', members: ['hero', 'role:mentor'], rel: 15 },
  { skill: 'dualStrike', members: ['hero', 'role:fieldAuditor'], rel: 12 },
  { skill: 'elementalFusion', members: ['hero', 'role:analyst'], rel: 12 },
  { skill: 'royalCommand', members: ['role:mentor', 'role:analyst'], rel: 20 },
];
