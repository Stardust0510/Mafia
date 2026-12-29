import { expect, type Page } from '@playwright/test';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const state = (p: Page): Promise<any> =>
  p.evaluate(() => structuredClone((globalThis as any).__game.session?.getState()));
export const mode = (p: Page) => p.locator('.stage').getAttribute('data-mode');

export async function tap(p: Page, key: string, times = 1) {
  for (let i = 0; i < times; i++) await p.keyboard.press(key, { delay: 20 });
}
/** Fails the test on any uncaught error or console error. */
export function watch(p: Page) {
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return () => expect(errors).toEqual([]);
}
export async function title(p: Page) {
  await p.goto('/');
  await p.locator('[data-screen=title] [role=menu]').waitFor();
}
/** Press Enter until the player can walk. */
export async function clearTalk(p: Page) {
  await expect(async () => {
    if ((await mode(p)) !== 'world' || (await p.locator('.stage').getAttribute('data-busy')) === 'true')
      await tap(p, 'Enter');
    expect(await mode(p)).toBe('world');
    expect(await p.locator('.stage').getAttribute('data-busy')).toBe('false');
  }).toPass({ timeout: 40_000, intervals: [60] });
}
export async function newGame(p: Page, name: string) {
  await title(p);
  await p.getByRole('menuitem', { name: 'New Game' }).click();
  await tap(p, 'Enter');
  await p.getByRole('textbox', { name: 'Name' }).fill(name);
  await tap(p, 'Enter');
  // Up from the first row wraps round to "Choose a class".
  await tap(p, 'ArrowUp');
  await tap(p, 'Enter', 3);
  await p.locator('[data-screen=game]').waitFor();
  await p.locator('.dialogue').waitFor();
}
/** Hold a direction until the hero reaches a place. */
export async function walk(p: Page, key: string, until: (s: any) => boolean) {
  await p.keyboard.down(key);
  try {
    await expect(async () => expect(until(await state(p))).toBe(true)).toPass({ timeout: 15_000, intervals: [40] });
  } finally {
    await p.keyboard.up(key);
  }
}
