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

/** What is forged in a part of the page: its name, with the metal in the next line. */
const forgedIn = (part: Locator): Locator => part.getByText(/^Forged: /);
const wordsOf = async (title: Locator): Promise<string> =>
  `${await title.innerText()} · ${await title.locator('xpath=following-sibling::p').innerText()}`;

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
    const title = forgedIn(training(page));
    await expect(title).toBeVisible();
    await expect(title).toBeInViewport();
    await expect(record.getByText(await wordsOf(title), { exact: true })).toBeVisible();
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

    const height = (await phone.boundingBox())?.height;
    for (const name of [/Bent-over row/, /Bent-over row/, /Bent-over row/, /Biceps curl/]) {
      await logSet(phone.getByRole('button', { name }));
    }
    // The last card is in sight already, so only the page itself could scroll from here
    const place = await page.evaluate(() => scrollY);
    await logSet(phone.getByRole('button', { name: /Biceps curl/ }));
    // Forged in the phone, while it lies finished in the other place
    const title = forgedIn(phone);
    await expect(forgedIn(training(page))).toBeVisible();
    expect(await title.isVisible()).toBe(false);
    await expect(title).toBeVisible();
    // In the place of the cards: the phone keeps its height and the page its place
    expect((await phone.boundingBox())?.height).toBeCloseTo(height ?? 0, 1);
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(place, 0);
    expect(await wordsOf(forgedIn(training(page)))).toBe(await wordsOf(title));
    await phone.getByRole('link', { name: 'See the record' }).click();
    const record = section(page, 'Cooled down, written down');
    await expect(record.getByText(await wordsOf(title), { exact: true })).toBeInViewport();
  });

  test('a workout ended by a change of its program has its item too, whole in a phone of one card', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openPage(page);
    const phone = page.getByRole('group', { name: 'The workout as the app shows it' });
    await logSet(phone.getByRole('button', { name: /Bent-over row/ }));
    for (let exercise = 0; exercise < 2; exercise += 1) {
      await program(page).getByRole('button', { name: 'Remove exercise' }).last().click();
    }
    await program(page).getByLabel('Sets').fill('2');
    await program(page).getByRole('button', { name: 'Update workout' }).click();

    const title = forgedIn(phone);
    await expect(title).toBeVisible();
    const place = await title.evaluate(element => {
      const ground = element.parentElement?.parentElement?.parentElement;
      return {
        needed: ground?.scrollHeight,
        given: ground?.clientHeight,
        top: ground?.getBoundingClientRect().top ?? 0,
        item: ground?.querySelector('svg')?.getBoundingClientRect().top ?? 0,
      };
    });
    expect(place.needed).toBe(place.given);
    expect(place.item).toBeGreaterThanOrEqual(place.top);
  });

  test('the drawings of the items come with the first logged set', async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on('response', response => {
      if (new URL(response.url()).pathname.endsWith('.js')) {
        scripts.push(response.text());
      }
    });
    const drawn = async (): Promise<boolean> => (await Promise.all(scripts)).some(text => text.includes('data-part'));
    await openPage(page);
    expect(await drawn()).toBe(false);

    await logSet(card(page, 'Biceps curl'));
    await expect.poll(drawn).toBe(true);
  });

  test('without the script of the drawings the item is named and the page goes on', async ({ page }) => {
    await openPage(page);
    await page.route('**/_next/**/*.js', route => route.abort());
    await logSet(card(page, 'Bench press'));
    for (let set = 0; set < 3; set += 1) {
      await logSet(card(page, 'Bent-over row'));
    }
    for (let set = 0; set < 2; set += 1) {
      await logSet(card(page, 'Biceps curl'));
    }

    await expect(forgedIn(training(page))).toBeVisible();
    await expect(section(page, 'Cooled down, written down').getByText(/^Forged: .+ · /)).toBeVisible();
    await expect(training(page).getByRole('button', { name: 'Train again' })).toBeVisible();
  });

  test('leads to a place on the page smoothly, and at once under reduced motion', async ({ page }) => {
    await openPage(page);
    const behavior = (): Promise<string> =>
      page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    expect(await behavior()).toBe('smooth');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await behavior()).toBe('auto');
  });

  test('a row dragged to the edge of the screen takes the page along without delay', async ({ page }) => {
    await openPage(page);
    const handle = program(page).getByRole('button', { name: 'Drag to reorder' }).first();
    await handle.scrollIntoViewIfNeeded();
    const box = await handle.boundingBox();
    if (!box) {
      throw new Error('The handle is not laid out');
    }
    const root = page.locator('html');

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 40, { steps: 5 });
    await expect(root).toHaveCSS('scroll-behavior', 'auto');
    await page.mouse.up();
    await expect(root).toHaveCSS('scroll-behavior', 'smooth');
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

    // A canvas is there only while sparks fly
    const sparks = page.evaluate(
      () =>
        new Promise<boolean>(resolve => {
          new MutationObserver(() => document.querySelector('canvas') && resolve(true)).observe(document.body, {
            childList: true,
            subtree: true,
          });
          setTimeout(() => resolve(false), 4000);
        }),
    );
    await logSetByKeyboard(card(page, 'Biceps curl'));
    await logSetByKeyboard(card(page, 'Bench press'));
    for (let set = 0; set < 3; set += 1) {
      await logSetByKeyboard(card(page, 'Bent-over row'));
    }
    await expect(forgedIn(training(page))).toBeFocused();
    expect(await sparks).toBe(false);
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
