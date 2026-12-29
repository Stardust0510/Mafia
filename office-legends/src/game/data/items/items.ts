import type { ItemDef } from '../../core/types';

const list: ItemDef[] = [
  // Weapons
  { id: 'letterOpener', name: 'Letter Opener', desc: 'Sharper than it has any right to be.', category: 'weapon', price: 60, stats: { atk: 3, crit: 0.04 } },
  { id: 'ironSabre', name: 'Iron Sabre', desc: 'A plain curved blade.', category: 'weapon', price: 120, stats: { atk: 5 }, classes: ['warrior', 'paladin', 'darkKnight', 'dragoon'] },
  { id: 'mechKeyboard', name: 'Mechanical Keyboard', desc: 'Loud. Heavy. Feared by the whole floor.', category: 'weapon', price: 260, stats: { atk: 8, spd: 1 } },
  { id: 'willowStaff', name: 'Willow Staff', desc: 'Cut from the banks of the Tuul.', category: 'weapon', price: 100, stats: { atk: 1, mag: 5 }, classes: ['mage', 'sage', 'summoner', 'bard'] },
  { id: 'goldenCalculator', name: 'Golden Calculator', desc: 'It is always right, which is unsettling.', category: 'weapon', price: 150, stats: { atk: 1, mag: 3, mp: 10 }, classes: ['mage', 'sage', 'summoner', 'bard'] },
  { id: 'taxStaff', name: "Tax Master's Staff", desc: 'Takes its due from everything it touches.', category: 'weapon', price: 420, stats: { mag: 10, mp: 8 }, classes: ['mage', 'sage', 'summoner', 'bard', 'paladin'] },
  { id: 'auditorSword', name: "Auditor's Sword", desc: 'It only cuts what does not add up. Light element.', category: 'weapon', price: 460, stats: { atk: 11, acc: 0.05 }, element: 'light', classes: ['warrior', 'paladin', 'darkKnight', 'dragoon', 'rogue'] },
  { id: 'hornBow', name: 'Horn Bow', desc: 'Layered horn, birch and sinew.', category: 'weapon', price: 300, stats: { atk: 8, acc: 0.05 }, classes: ['ranger', 'rogue'] },
  { id: 'fallingLance', name: 'Falling Lance', desc: 'Weighted for a long way down.', category: 'weapon', price: 300, stats: { atk: 9 }, classes: ['dragoon', 'warrior', 'darkKnight'] },
  { id: 'sentinelGlaive', name: 'Sentinel Glaive', desc: 'Held one door for a thousand years.', category: 'weapon', price: 1200, stats: { atk: 16, def: 3 }, element: 'light', classes: ['warrior', 'paladin', 'darkKnight', 'dragoon'] },
  { id: 'weigherRod', name: "Weigher's Rod", desc: 'Balanced on nothing at all.', category: 'weapon', price: 1200, stats: { mag: 15, mp: 14, spd: 2 }, classes: ['mage', 'sage', 'summoner', 'bard'] },
  { id: 'dawnFang', name: 'Dawn Fang', desc: 'A knife the colour of early morning.', category: 'weapon', price: 1200, stats: { atk: 14, crit: 0.1, spd: 3 }, element: 'light', classes: ['rogue', 'ranger'] },
  // Armor
  { id: 'corporateSuit', name: 'Corporate Suit', desc: 'Confidence, pressed and lined.', category: 'armor', price: 80, stats: { def: 2, eva: 0.03 } },
  { id: 'paddedDeel', name: 'Padded Deel', desc: 'A quilted traditional robe. Warm. Resists ice.', category: 'armor', price: 120, stats: { def: 3, hp: 6 }, resist: { ice: 0.75 } },
  { id: 'scaleVest', name: 'Scale Vest', desc: 'Small iron plates laced on felt.', category: 'armor', price: 200, stats: { def: 6, spd: -1 }, classes: ['warrior', 'paladin', 'darkKnight', 'dragoon', 'ranger'] },
  { id: 'auditorRobe', name: "Auditor's Robe", desc: 'Many pockets. All documented.', category: 'armor', price: 380, stats: { def: 6, mag: 3, mp: 6 } },
  { id: 'executiveArmor', name: 'Executive Armor', desc: 'Boardroom steel.', category: 'armor', price: 620, stats: { def: 10, hp: 15 }, classes: ['warrior', 'paladin', 'darkKnight', 'dragoon'] },
  { id: 'guardianMail', name: 'Ancient Guardian Mail', desc: 'It remembers the shape of its last wearer. Resists dark.', category: 'armor', price: 1000, stats: { def: 11, hp: 20 }, resist: { dark: 0.6 } },
  // Accessories
  { id: 'windCharm', name: 'Wind Charm', desc: 'A blue ribbon that is never quite still.', category: 'accessory', price: 180, stats: { spd: 2 } },
  { id: 'lanyard', name: 'Visitor Lanyard', desc: 'Somehow opens most conversations.', category: 'accessory', price: 90, stats: { hp: 10 } },
  { id: 'claritySpecs', name: 'Clarity Spectacles', desc: 'Immune to Blind. Better aim.', category: 'accessory', price: 320, stats: { acc: 0.08 }, immune: ['blind'] },
  { id: 'emberRing', name: 'Hearth Ring', desc: 'Always warm. Immune to Freeze.', category: 'accessory', price: 360, stats: { mag: 2 }, immune: ['freeze'], resist: { ice: 0.7 } },
  { id: 'legendaryLedger', name: 'Legendary Ledger', desc: 'Every debt you were ever owed.', category: 'accessory', price: 900, stats: { atk: 3, mag: 3, mp: 10 } },
  { id: 'nameplate', name: 'Unmarked Nameplate', desc: 'Someone’s. You carry it so it is not lost. Immune to Silence.', category: 'accessory', price: 0, stats: { hp: 12, mp: 6 }, immune: ['silence'] },
  // Consumables
  { id: 'coffeePotion', name: 'Coffee Potion', desc: 'Restores 14 MP.', category: 'consumable', price: 25, use: { mp: 14 } },
  { id: 'energyDrink', name: 'Energy Drink', desc: 'Restores 20 HP. In battle, also raises Speed.', category: 'consumable', price: 35, use: { hp: 20, grant: [{ status: 'spdUp', turns: 3 }] } },
  { id: 'lunchBox', name: 'Lunch Box', desc: 'Restores 90 HP.', category: 'consumable', price: 60, use: { hp: 90 } },
  { id: 'buuz', name: 'Buuz', desc: 'Steamed dumplings. Restores 45 HP.', category: 'consumable', price: 25, use: { hp: 45 } },
  { id: 'khuushuur', name: 'Khuushuur', desc: 'Fried meat pastry. Restores 30 HP and raises Attack in battle.', category: 'consumable', price: 30, use: { hp: 30, grant: [{ status: 'atkUp', turns: 3 }] } },
  { id: 'suuteiTsai', name: 'Suutei Tsai', desc: 'Salted milk tea. Restores 20 HP and 10 MP.', category: 'consumable', price: 30, use: { hp: 20, mp: 10 } },
  { id: 'tsuivan', name: 'Tsuivan', desc: 'Fried noodles with mutton. Restores half of max HP.', category: 'consumable', price: 80, use: { hpPct: 0.5 } },
  { id: 'healingPotion', name: 'Healing Potion', desc: 'Restores 150 HP.', category: 'consumable', price: 110, use: { hp: 150 } },
  { id: 'ether', name: 'Ether', desc: 'Restores 40 MP.', category: 'consumable', price: 130, use: { mp: 40 } },
  { id: 'remedy', name: 'Juniper Smoke', desc: 'Removes every ailment.', category: 'consumable', price: 40, use: { cure: 'all' } },
  { id: 'phoenixFeather', name: 'Phoenix Feather', desc: 'Revives a fallen ally with half HP.', category: 'consumable', price: 150, use: { revive: 0.5 } },
  // Quest items
  { id: 'hollowSeal', name: 'The Unwritten Ledger', desc: 'Its pages fill themselves in, then forget.', category: 'quest', price: 0 },
  { id: 'taxKey', name: 'Brass Half-Key', desc: 'Kept by Tax. Half of something.', category: 'quest', price: 0 },
  { id: 'auditKey', name: 'Iron Half-Key', desc: 'Kept by Audit. Half of something.', category: 'quest', price: 0 },
  { id: 'stampedPage', name: 'Stamped Page', desc: 'A page of the old floor register.', category: 'quest', price: 0 },
  { id: 'merchantPack', name: "Merchant's Pack", desc: 'Heavy, embroidered, and chewed at one corner.', category: 'quest', price: 0 },
  { id: 'coffeeTin', name: 'The Good Coffee', desc: 'Labelled DO NOT TOUCH, in several hands.', category: 'quest', price: 0 },
  { id: 'reading', name: 'Risk Reading', desc: 'Numbers that lean slightly to one side.', category: 'quest', price: 0 },
  { id: 'ruinKey', name: 'Keeper’s Key', desc: 'Cold, and shaped like a pen.', category: 'quest', price: 0 },
  { id: 'firstSeal', name: 'The First Seal', desc: 'One of five signatures holding the world open.', category: 'quest', price: 0 },
  // Collectibles
  { id: 'ankleBone', name: 'Painted Ankle Bone', desc: 'A shagai, painted blue. Lands on Horse suspiciously often.', category: 'collectible', price: 40 },
  { id: 'oldCoin', name: 'Coin of Nomt', desc: 'No ruler’s face. Just an open book.', category: 'collectible', price: 75 },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(list.map((i) => [i.id, i]));

export const SHOPS: Record<string, { name: string; keeper: string; stock: string[]; faction?: { id: 'mainOffice' | 'agency'; min: number; stock: string[] } }> = {
  cafe: { name: 'Blue Kettle Café', keeper: 'cafeOwner', stock: ['suuteiTsai', 'buuz', 'khuushuur', 'coffeePotion', 'tsuivan', 'lunchBox', 'energyDrink'] },
  store: { name: 'Department Store', keeper: 'shopkeeper', stock: ['remedy', 'phoenixFeather', 'ironSabre', 'willowStaff', 'mechKeyboard', 'hornBow', 'fallingLance', 'corporateSuit', 'paddedDeel', 'scaleVest', 'windCharm', 'claritySpecs'] },
  supply: { name: 'Office Supply Cupboard', keeper: 'role:facilities', stock: ['coffeePotion', 'lunchBox', 'remedy', 'mechKeyboard', 'goldenCalculator'], faction: { id: 'mainOffice', min: 25, stock: ['auditorSword', 'taxStaff', 'executiveArmor'] } },
  agencyDesk: { name: 'Agency Field Desk', keeper: 'role:agencyReception', stock: ['healingPotion', 'coffeePotion', 'remedy', 'phoenixFeather', 'claritySpecs'], faction: { id: 'agency', min: 20, stock: ['auditorRobe', 'emberRing', 'ether'] } },
  echo: { name: 'Offerings', keeper: 'keeperEcho', stock: ['healingPotion', 'ether', 'remedy', 'phoenixFeather', 'emberRing', 'auditorRobe', 'auditorSword', 'taxStaff', 'hornBow', 'fallingLance'] },
};
