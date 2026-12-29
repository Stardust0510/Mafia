import { totalStats } from '../characters/stats';
import type { EquipSlot, GameState } from '../core/types';
import { ITEMS } from '../data/items/items';

export const MAX_STACK = 99;

export function addItem(s: GameState, id: string, n = 1): void {
  if (!ITEMS[id]) throw new Error(`Unknown item ${id}`);
  s.inventory[id] = Math.min(MAX_STACK, (s.inventory[id] ?? 0) + n);
}

export function removeItem(s: GameState, id: string, n = 1): boolean {
  if ((s.inventory[id] ?? 0) < n) return false;
  s.inventory[id] -= n;
  if (!s.inventory[id]) delete s.inventory[id];
  return true;
}

export const canEquip = (s: GameState, charId: string, item: string): boolean => {
  const it = ITEMS[item];
  const slots = ['weapon', 'armor', 'accessory'];
  return !!it && slots.includes(it.category) && (!it.classes || it.classes.includes(s.chars[charId].classId));
};

const clampVitals = (s: GameState, charId: string) => {
  const ch = s.chars[charId];
  const t = totalStats(ch);
  ch.hp = Math.min(ch.hp, t.hp);
  ch.mp = Math.min(ch.mp, t.mp);
};

export function equip(s: GameState, charId: string, item: string): boolean {
  if (!canEquip(s, charId, item) || !removeItem(s, item)) return false;
  const slot = ITEMS[item].category as EquipSlot;
  const old = s.chars[charId].equip[slot];
  if (old) addItem(s, old);
  s.chars[charId].equip[slot] = item;
  clampVitals(s, charId);
  return true;
}

export function unequip(s: GameState, charId: string, slot: EquipSlot): boolean {
  const old = s.chars[charId].equip[slot];
  if (!old) return false;
  s.chars[charId].equip[slot] = null;
  addItem(s, old);
  clampVitals(s, charId);
  return true;
}

/** Use a consumable outside battle. False (and nothing spent) when it would do nothing. */
export function useItem(s: GameState, item: string, charId: string): boolean {
  const use = ITEMS[item]?.use;
  const ch = s.chars[charId];
  if (!use || !ch || !s.inventory[item]) return false;
  const t = totalStats(ch);
  if (use.revive) {
    if (ch.hp > 0) return false;
    ch.hp = Math.ceil(t.hp * use.revive);
    return removeItem(s, item);
  }
  if (ch.hp <= 0) return false;
  const hp = Math.min(t.hp, ch.hp + (use.hp ?? 0) + Math.floor(t.hp * (use.hpPct ?? 0)));
  const mp = Math.min(t.mp, ch.mp + (use.mp ?? 0));
  if (hp === ch.hp && mp === ch.mp) return false;
  ch.hp = hp;
  ch.mp = mp;
  return removeItem(s, item);
}

export const sellPrice = (id: string): number => Math.floor(ITEMS[id].price / 2);

export function buy(s: GameState, id: string): boolean {
  if (s.gold < ITEMS[id].price || (s.inventory[id] ?? 0) >= MAX_STACK) return false;
  s.gold -= ITEMS[id].price;
  addItem(s, id);
  return true;
}

export function sell(s: GameState, id: string): boolean {
  if (ITEMS[id].category === 'quest' || !ITEMS[id].price || !removeItem(s, id)) return false;
  s.gold += sellPrice(id);
  return true;
}
