import { expect, type Locator, type Page, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

const section = (page: Page, name: string): Locator => page.getByRole('region', { name });
const program = (page: Page): Locator => section(page, 'Put your workout together');
const training = (page: Page): Locator => section(page, 'Strike by strike');
const card = (page: Page, name: string): Locator => training(page).getByRole('button', { name: new RegExp(name) });

/** Two taps as far apart as a finger makes them. */
const logSet = async (exercise: Locator): Promise<void> => {
  await exercise.dblclick({ delay: 20 });
};

const logSetByKeyboard = async (exercise: Locator): Promise<void> => {
  await exercise.press('Enter');
  await exercise.press('Enter', { delay: 20 });
};

/** The demo is readable at once and answers when its script, loaded after the page, has come. */
const openPage = async (page: Page): Promise<void> => {
  await page.goto('/en');
  await page.waitForLoadState('networkidle');
};

test.describe('Demo of the public page', () => {
  test('a program is changed, trained to the last set and becomes a record', async ({ page }) => {
    await openPage(page);
    await program(page).getByLabel('Weight (kg)').first().fill('70');
    await program(page).getByRole('button', { name: 'Move down' }).first().click();
    await expect(program(page).getByRole('heading', { level: 4 })).toHaveText([
      'Bent-over row',
      'Bench press',
      'Biceps curl',
    ]);

    await logSet(card(page, 'Bench press'));
    await expect(card(page, 'Bench press')).toContainText('1 / 3');
    await expect(training(page).getByRole('status')).toHaveText(/^560 kg lifted$/);
    await logSet(card(page, 'Bench press'));
    await logSet(card(page, 'Bench press'));
    for (let set = 0; set < 3; set += 1) {
      await logSet(card(page, 'Bent-over row'));
    }
    for (let set = 0; set < 2; set += 1) {
      await logSet(card(page, 'Biceps curl'));
    }

    await expect(training(page).getByRole('status')).toHaveText(/^3,516 kg lifted$/);
    const record = section(page, 'Cooled down, written down');
    await record.getByRole('button', { name: /Upper body/ }).click();
    await expect(record.getByText('70 kg × 8 reps')).toBeVisible();
  });

  test('works from the keyboard with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPage(page);
    const moveUp = program(page).getByRole('button', { name: 'Move up' }).last();
    await moveUp.press('Enter');
    await expect(program(page).getByRole('heading', { level: 4 })).toHaveText([
      'Bench press',
      'Biceps curl',
      'Bent-over row',
    ]);
    // The focus stays on the button that moved with its exercise
    await expect(program(page).getByRole('button', { name: 'Move up' }).nth(1)).toBeFocused();

    await logSetByKeyboard(card(page, 'Biceps curl'));
    await expect(card(page, 'Biceps curl')).toContainText('1 / 2');
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  // @invariant workout-list/export-import
  test('the saved file gives the same program in the app', async ({ page }) => {
    await openPage(page);
    await program(page).getByLabel('Weight (kg)').first().fill('72.5');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save as a file' }).click();
    const file = await (await download).path();

    const { email, password } = await seedUser('user');
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/lists');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'set-forge-workout.json',
      mimeType: 'application/json',
      buffer: await readFile(file),
    });
    await page.getByRole('button', { name: 'Import', exact: true }).click();

    await page.getByRole('link', { name: 'Open Upper body' }).click();
    await expect(page.getByText('Bench press').first()).toBeVisible();
    await expect(page.getByText('72.5 kg').first()).toBeVisible();
  });
});
