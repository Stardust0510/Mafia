import { describe, expect, it } from 'vitest';
import type { ClassId } from '../../src/game/core/types';
import { decode, encode } from '../../src/game/save/saves';
import { Bot, fresh } from './helpers';
import { playMain } from './story';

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

  it.each([
    ['The Main Office', 'custody'],
    ['The Agency. Bring', 'open'],
  ])('choosing "%s" leads to the %s ending', (choice, id) => {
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
