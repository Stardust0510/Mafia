import { describe, expect, it } from 'vitest';
import type { ClassId } from '../../src/game/core/types';
import { decode, encode } from '../../src/game/save/saves';
import { Bot, fresh } from './helpers';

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

describe('the vertical slice can be finished', () => {
  const classes: ClassId[] = ['warrior', 'mage', 'rogue', 'paladin'];
  it.each(classes)('as a %s, main story only', (cls) => {
    const bot = new Bot(fresh(cls, 11));
    playMain(bot);
    for (const q of ['firstDay', 'departmentWars', 'fiveSeals']) expect(bot.state.quests[q].status).toBe('done');
    console.log(`${cls}: ${bot.describe()}, ${bot.battles} battles, ${bot.state.steps} steps, ${bot.state.gold} gold`);
  });

  it('with side quests, then free roam and a class change', () => {
    const bot = new Bot(fresh('paladin', 3));
    bot.prefer = ['share if you do', 'Both of you, or neither'];
    playMain(bot, { sides: true });
    const s = bot.state;
    expect(s.ending).toBe('shared');
    // Merchant and the hidden treasure
    bot.go(65, 65);
    bot.go(66, 65);
    expect(s.inventory.merchantPack).toBe(1);
    bot.use(36, 69).use(62, 54);
    expect(s.quests.zaisanTreasure.status).toBe('done');
    bot.talk('merchant');
    expect(s.quests.merchant.status).toBe('done');
    // Tea for the elder
    bot.go(25, 27);
    bot.session.dispatch({ type: 'interact' });
    s.inventory.suuteiTsai = Math.max(1, s.inventory.suuteiTsai ?? 0);
    bot.go(6, 8).talk('elder');
    bot.talk('elder');
    expect(s.quests.elderTea.status).toBe('done');
    // The Empty Desk and the printer
    bot.go(17, 27).go(24, 9).use(9, 16);
    expect(s.quests.emptyDesk.status).toBe('active');
    bot.go(14, 16).talk('staffA');
    bot.use(8, 7).talk('staffA');
    expect(s.quests.printer.status).toBe('done');
    bot.go(13, 16).go(25, 27).talk('cafeOwner').go(6, 8).go(17, 27).go(24, 9).use(9, 16);
    expect(s.quests.emptyDesk.status).toBe('done');
    expect(s.inventory.nameplate ?? Object.values(s.chars).some((c) => c.equip.accessory === 'nameplate')).toBeTruthy();
    // Stone of Paths
    bot.go(14, 16).go(13, 16).use(29, 68);
    expect(s.map).toBe('ruin_court');
    bot.prefer = ['Dragoon'];
    bot.use(3, 8);
    expect(s.chars.hero.classId).toBe('dragoon');
    expect(Object.values(s.quests).every((q) => q.status === 'done')).toBe(true);
    console.log(`sides: ${bot.describe()}, ${bot.battles} battles`);
  });

  it.each([['The Main Office', 'custody'], ['The Agency. Bring', 'open']])('choosing "%s" leads to the %s ending', (choice, id) => {
    const bot = new Bot(fresh('warrior', 5));
    bot.prefer = [choice];
    playMain(bot);
    expect(bot.state.ending).toBe(id);
  });

  it('hides the shared ending until both organisations are friendly', () => {
    const bot = new Bot(fresh('warrior', 5));
    bot.prefer = ['Everything. Here', 'They have a right', 'Let {taxLead}', 'Both of you, or neither'];
    bot.state.rep.mainOffice = -40;
    playMain(bot);
    expect(bot.state.ending).toBe('custody');
  });

  it('survives a save and load halfway through', () => {
    const a = new Bot(fresh('rogue', 21));
    a.go(17, 27).talk('role:reception').go(24, 9).talk('role:mentor');
    const loaded = decode(encode(a.state)).state;
    expect(loaded).toEqual(a.state);
    const b = new Bot(loaded);
    b.talk('role:taxLead').talk('role:auditLead').talk('role:managingPartner');
    expect(b.state.party).toHaveLength(2);
  });
});
