import { expect } from 'vitest';
import type { Bot } from './helpers';

/** Chapters 1 to 3 by the main path, with the shopping a normal player would do. */
export function playMain(bot: Bot, opts: { sides?: boolean } = {}) {
  const s = bot.state;
  // Chapter 1
  bot.go(17, 27).talk('role:reception').go(24, 9);
  bot.talk('role:mentor').talk('role:taxLead').talk('role:auditLead').talk('role:managingPartner');
  expect(s.party).toHaveLength(2);
  bot.go(14, 16).go(3, 9).use(25, 3);
  expect(s.chapter).toBe(2);
  expect(s.map).toBe('office_2f');
  // Chapter 2
  bot.use(9, 16).talk('role:taxLead').use(25, 2).use(16, 11).go(14, 16);
  bot.use(8, 7).use(6, 1).use(11, 10);
  if (opts.sides) {
    bot.talk('role:facilities').go(3, 9).use(2, 11).go(2, 2).talk('role:facilities');
    expect(s.quests.coffee.status).toBe('done');
  }
  bot.go(24, 9).talk('role:taxLead').talk('role:auditLead');
  expect(s.inventory.taxKey && s.inventory.auditKey).toBeTruthy();
  expect(s.party).toHaveLength(3);
  bot.go(14, 16).talk('role:facilities');
  bot.go(3, 9).use(28, 12).use(27, 14).go(27, 14).use(3, 9).use(20, 9).go(11, 5);
  expect(s.flags.registrarDown).toBe(true);
  expect(s.chapter).toBe(3);
  expect(s.season).toBe('winter');
  // Chapter 3
  bot.go(14, 16).talk('role:facilities').go(13, 16);
  if (opts.sides) {
    bot.go(25, 27).talk('cafeOwner').go(6, 8).talk('merchant');
  }
  bot.go(69, 43).talk('role:agencyReception').go(22, 8).talk('role:agencyHead');
  if (opts.sides) bot.talk('role:researcher');
  bot.talk('role:committeeChair').go(22, 8).go(11, 14);
  if (opts.sides) {
    bot.use(41, 24).use(56, 54).use(14, 54);
    bot.go(69, 43).go(22, 8).talk('role:researcher').go(22, 8).go(11, 14);
    expect(s.chars['ph-aadar']).toBeTruthy();
    expect(s.quests.invisibleRisk.status).toBe('done');
  }
  bot.go(29, 68);
  expect(s.map).toBe('ruin_court');
  bot.talk('keeperEcho').go(14, 1);
  // Room of Hours: dusk, night, dawn, noon. Then the Room of Weights.
  bot.use(31, 22).use(31, 15).use(26, 15).use(26, 22);
  expect(s.flags.runesDone).toBe(true);
  bot.go(4, 16);
  for (let i = 0; i < 4; i++) bot.step('down');
  bot.go(8, 19);
  for (let i = 0; i < 4; i++) bot.step('left');
  bot.go(3, 20);
  for (let i = 0; i < 3; i++) bot.step('up');
  expect(s.flags.weightsDone).toBe(true);
  bot.use(16, 6).use(13, 2).go(16, 1).go(10, 8).go(10, 7);
  expect(s.flags.sentinelDown).toBe(true);
  expect(s.map).toBe('ub');
  expect(s.ending).toBeTruthy();
  expect(s.season).toBe('spring');
}
