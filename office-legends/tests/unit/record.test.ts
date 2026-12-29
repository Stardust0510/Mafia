import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LocalSession, type Command } from '../../src/game/core/session';
import { Bot, fresh } from './helpers';
import { playMain } from './story';

/** Records a whole playthrough so the browser test can replay it through the real screens. */
it('records the story for the browser replay', () => {
  const log: Command[] = [];
  const start = structuredClone(fresh('paladin', 3));
  const real = LocalSession.prototype.dispatch;
  LocalSession.prototype.dispatch = function (this: LocalSession, c: Command) {
    log.push(structuredClone(c));
    real.call(this, c);
  };
  try {
    const bot = new Bot(structuredClone(start));
    bot.prefer = ['share if you do', 'Both of you, or neither'];
    playMain(bot, { sides: true });
    // The same commands on a fresh session must land on exactly the same state.
    LocalSession.prototype.dispatch = real;
    const again = new LocalSession(structuredClone(start));
    log.forEach((c) => again.dispatch(c));
    expect(again.getState()).toEqual(bot.state);
    mkdirSync('.replay', { recursive: true });
    writeFileSync('.replay/story.json', JSON.stringify({ start, log, final: bot.state }));
  } finally {
    LocalSession.prototype.dispatch = real;
  }
});
