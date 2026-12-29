import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { state, title, watch } from './play';

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Replays a recorded playthrough (three chapters, side quests, both bosses, an ending) through the real
 * scenes and windows. Each command waits until the screen says the player could act, so a stuck
 * transition, dialogue or battle animation fails the test.
 */
test('the whole story plays through the real screens', async ({ page }) => {
  test.setTimeout(240_000);
  const { start, log, final } = JSON.parse(readFileSync('.replay/story.json', 'utf8'));
  const ok = watch(page);
  await title(page);
  const seen = await page.evaluate(
    async ([begin, commands]: [any, any[]]) => {
      const g = (globalThis as any).__game;
      g.setSettings({ battleSpeed: 40, textSpeed: 0, mute: true });
      // Wandering townsfolk are random by design; hold them still so the recording fits.
      const real = g.dispatch.bind(g);
      g.dispatch = (c: any) => (c.type === 'tick' ? undefined : real(c));
      g.play(begin);
      const shown = { maps: new Set<string>(), talk: 0, battles: 0, chapters: new Set<string>() };
      const wait = (f: () => boolean, what: string) =>
        new Promise<void>((done, fail) => {
          const t0 = performance.now();
          const look = () => {
            const u = g.get();
            if (u.chapter) {
              shown.chapters.add(u.chapter.title);
              g.skipChapter();
            }
            if (f()) return done();
            if (performance.now() - t0 > 15000) return fail(new Error(`Stuck before ${what}`));
            setTimeout(look, 4);
          };
          look();
        });
      for (const [i, c] of commands.entries()) {
        if (c.type === 'begin') continue; // The game starts itself.
        await wait(
          () => {
            const u = g.get();
            const v = g.session.getView();
            if (v.mode === 'battle')
              return !!u.battle && (c.type === 'battleDone' ? u.battle.result === 'victory' : u.battle.ready);
            if (u.busy) return false;
            if (v.mode === 'dialogue') return !!document.querySelector('.dialogue');
            return true;
          },
          `#${i} ${JSON.stringify(c)}`,
        );
        shown.maps.add(g.session.getState().map);
        if (c.type === 'advance') shown.talk++;
        if (c.type === 'battleDone') {
          shown.battles++;
          g.leaveBattle();
        } else if (c.type === 'battle') g.act(c.action);
        else g.dispatch(c);
      }
      await wait(() => !g.get().busy, 'the end');
      return { maps: shown.maps.size, talk: shown.talk, battles: shown.battles, chapters: [...shown.chapters] };
    },
    [start, log] as [any, any[]],
  );
  expect({ ...(await state(page)), playMs: 0 }).toEqual({ ...final, playMs: 0 });
  expect(seen.chapters).toHaveLength(3);
  expect(seen.maps).toBeGreaterThanOrEqual(10);
  await expect(page.getByText('END OF THE FIRST SEAL')).toBeVisible();
  console.log(JSON.stringify(seen));
  ok();
});
