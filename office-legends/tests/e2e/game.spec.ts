import { expect, test } from '@playwright/test';
import { clearTalk, mode, newGame, state, tap, title, walk, watch } from './play';

/* eslint-disable @typescript-eslint/no-explicit-any */
test('new game by keyboard, enter the office, talk, save, reload, continue', async ({ page }) => {
  const ok = watch(page);
  await newGame(page, 'Сараа');
  await clearTalk(page);
  expect((await state(page)).hero.name).toBe('Сараа');
  await walk(page, 'ArrowUp', (s) => s.map === 'office_1f');
  await clearTalk(page);
  // The doorway autosaves by itself.
  await expect
    .poll(() => page.evaluate(async () => (await (globalThis as any).__game.saves.info('auto')).status))
    .toBe('ok');
  await walk(page, 'w', (s) => s.y <= 10);
  await walk(page, 'ArrowLeft', (s) => s.dir === 'left' && s.x <= 12);
  await page.keyboard.press('Escape');
  await page.getByRole('menuitem', { name: 'Save', exact: true }).click();
  await page.getByRole('menu', { name: 'Save slots' }).getByRole('menuitem').first().click();
  await expect(page.getByText('Saved to Slot 1.')).toBeVisible();
  const before = await state(page);
  await page.reload();
  await page.getByRole('menuitem', { name: 'Continue' }).click();
  await clearTalk(page);
  const after = await state(page);
  expect({ ...after, playMs: 0 }).toEqual({ ...before, playMs: 0 });
  ok();
});

test('a battle can be fought and won with the keyboard', async ({ page }) => {
  const ok = watch(page);
  await newGame(page, 'Bat');
  await clearTalk(page);
  await page.evaluate(() => {
    const g = (globalThis as any).__game;
    const s = structuredClone(g.session.getState());
    Object.assign(s.chars.hero, { level: 6, hp: 90, mp: 30 });
    s.inventory.buuz = 2;
    s.chapter = 2;
    g.play(s);
  });
  await clearTalk(page);
  await page.evaluate(() => (globalThis as any).__game.session.run([{ battle: 'arch4' }]));
  const ready = page.locator('[data-ready=true]');
  await ready.waitFor();
  // Items, first item, on the hero: spends one.
  await tap(page, 'ArrowDown', 2);
  await tap(page, 'Enter', 3);
  await expect
    .poll(async () =>
      page.evaluate(
        () => Object.values((globalThis as any).__game.session.getView().battle?.itemsUsed ?? { x: 1 }).length,
      ),
    )
    .toBe(1);
  // Then simply attack until it is over.
  await expect(async () => {
    if (await ready.isVisible()) await tap(page, 'Enter', 2);
    await expect(page.getByText('VICTORY')).toBeVisible({ timeout: 10 });
  }).toPass({ timeout: 60_000, intervals: [100] });
  const xp = (await state(page)).chars.hero.xp;
  expect(xp).toBeGreaterThan(0);
  await tap(page, 'Enter');
  await expect.poll(() => mode(page)).toBe('world');
  await expect(page.locator('.hud')).toBeVisible();
  ok();
});

test('defeat offers a way back to the last checkpoint', async ({ page }) => {
  const ok = watch(page);
  await newGame(page, 'Oyu');
  await clearTalk(page);
  await walk(page, 'ArrowUp', (s) => s.map === 'office_1f');
  await clearTalk(page);
  await page.evaluate(() => (globalThis as any).__game.session.run([{ battle: 'sentinel' }]));
  const ready = page.locator('[data-ready=true]');
  await expect(async () => {
    if (await ready.isVisible()) await tap(page, 'Enter', 2);
    await expect(page.getByText('THE PAGE GOES BLANK')).toBeVisible({ timeout: 10 });
  }).toPass({ timeout: 60_000, intervals: [100] });
  await tap(page, 'Enter');
  await clearTalk(page);
  expect((await state(page)).map).toBe('office_1f');
  ok();
});

test('settings and an extra key survive a reload', async ({ page }) => {
  await title(page);
  await page.getByRole('menuitem', { name: 'Settings' }).click();
  await tap(page, 'ArrowDown');
  await tap(page, 'ArrowLeft', 2);
  await page.getByRole('menuitem', { name: 'Mute' }).click();
  await page.getByRole('menuitem', { name: 'Key bindings' }).click();
  await tap(page, 'Enter');
  await expect(page.getByText('Press a key…')).toBeVisible();
  await tap(page, 'i');
  await page.reload();
  await page.getByRole('menuitem', { name: 'Settings' }).waitFor();
  const s = await page.evaluate(() => (globalThis as any).__game.get().settings);
  expect(s).toMatchObject({ music: 0.4, mute: true, extraKeys: { up: 'KeyI' } });
  // The new key moves the cursor up, from New Game past the top to Credits.
  await tap(page, 'i', 2);
  await expect(page.locator('.menu .on')).toHaveText(/Credits/);
});

test('a damaged save is reported, recovered from backup, and never crashes the title', async ({ page }) => {
  const ok = watch(page);
  await newGame(page, 'Tem');
  await clearTalk(page);
  await page.evaluate(async () => {
    const g = (globalThis as any).__game;
    await g.save('slot1');
    await g.save('slot1');
    await g.save('slot2');
    const db = await new Promise<IDBDatabase>(
      (r) => (indexedDB.open('office-legends').onsuccess = (e) => r((e.target as any).result)),
    );
    const tx = db.transaction('saves', 'readwrite');
    tx.objectStore('saves').put('{broken', 'slot1');
    tx.objectStore('saves').put('{broken', 'slot2');
    await new Promise((r) => (tx.oncomplete = r));
    db.close();
  });
  await page.reload();
  await page.getByRole('menuitem', { name: 'Load Game' }).click();
  await expect(page.getByRole('menuitem', { name: /Slot 1.*backup/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Slot 2.*Damaged/ })).toBeVisible();
  await page.getByRole('menuitem', { name: /Slot 1/ }).click();
  await clearTalk(page);
  expect((await state(page)).hero.name).toBe('Tem');
  ok();
});

test('every menu page opens, and Escape always leads back to the game', async ({ page }) => {
  const ok = watch(page);
  await newGame(page, 'Nara');
  await clearTalk(page);
  await tap(page, 'Escape');
  for (const t of [
    'Characters',
    'Inventory',
    'Equipment',
    'Skills',
    'Party',
    'Quests',
    'Map',
    'Factions',
    'Save',
    'Load',
    'Settings',
  ]) {
    await page.getByRole('menu', { name: 'Game menu' }).getByRole('menuitem', { name: t, exact: true }).click();
    await expect(page.locator('.page .panel-title')).toHaveText(t.toUpperCase());
    await tap(page, 'ArrowDown');
    await tap(page, 'Escape');
  }
  await tap(page, 'Escape');
  await expect(page.locator('.gm')).toHaveCount(0);
  const y = (await state(page)).y;
  await walk(page, 'ArrowUp', (s) => s.y < y);
  ok();
});
