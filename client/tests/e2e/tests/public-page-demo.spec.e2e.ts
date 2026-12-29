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

    // The page opens with two sets of the bench press done
    await expect(card(page, 'Bench press')).toContainText('2 / 3');
    await logSet(card(page, 'Bench press'));
    await expect(card(page, 'Bench press')).toContainText('3 / 3');
    await expect(training(page).getByRole('status').first()).toHaveText(/^1,680 kg lifted\. Sets done: 3 of 8$/);
    for (let set = 0; set < 3; set += 1) {
      await logSet(card(page, 'Bent-over row'));
    }
    for (let set = 0; set < 2; set += 1) {
      await logSet(card(page, 'Biceps curl'));
    }

    await expect(training(page).getByRole('status').first()).toHaveText(/^3,516 kg lifted\. Sets done: 8 of 8$/);
    const record = section(page, 'Cooled down, written down');
    await record.getByRole('button', { name: /Upper body/ }).click();
    await expect(record.getByText('70 kg × 8 reps')).toBeVisible();

    await training(page).getByRole('button', { name: 'Train again' }).click();
    await expect(training(page).getByRole('group', { name: 'Upper body' })).toBeFocused();
    await expect(training(page).getByRole('status').first()).toHaveText(/^0 kg lifted\. Sets done: 0 of 8$/);
    await expect(record.getByRole('button', { name: /Upper body/ })).toBeVisible();
  });

  test('the phone beside the heading trains the same workout', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openPage(page);
    const phone = page.getByRole('group', { name: 'The workout as the app shows it' });

    await logSet(phone.getByRole('button', { name: /Bench press/ }));

    await expect(phone).toContainText('1,500 kg lifted');
    await expect(card(page, 'Bench press')).toContainText('3 / 3');
    await expect(training(page).getByRole('status').first()).toContainText('Sets done: 3 of 8');
  });

  test('an arrow with nowhere to go leaves the focus where the typing is', async ({ page }) => {
    await openPage(page);
    await logSet(card(page, 'Bench press'));
    await program(page).getByRole('button', { name: 'Move up' }).first().click();

    const weight = program(page).getByLabel('Weight (kg)').first();
    await weight.clear();
    await page.keyboard.type('75');

    await expect(weight).toHaveValue('75');
  });

  test('waits for its script instead of losing what is typed before it', async ({ page }) => {
    await page.route('**/_next/**/*.js', route => route.abort());
    await page.goto('/en');
    const weight = page.locator('section', { hasText: 'Put your workout together' }).locator('input').first();
    await expect(weight).toHaveValue('62.5');
    expect(await weight.evaluate(input => input.closest('[inert]') !== null)).toBe(true);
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
    const moving = await card(page, 'Biceps curl').evaluate(element =>
      element.getAnimations({ subtree: true }).map(animation => animation.playState),
    );
    expect(moving).toEqual([]);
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
