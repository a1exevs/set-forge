import { expect, type Page, test } from '@playwright/test';

const openPage = async (page: Page): Promise<void> => {
  await page.goto('/en');
  await page.waitForLoadState('networkidle');
};

test.describe('Under the hood of the public page', () => {
  test('a running workout is updated by its program and keeps the logged sets', async ({ page }) => {
    await openPage(page);
    const program = page.getByRole('region', { name: 'Put your workout together' });
    const training = page.getByRole('region', { name: 'Strike by strike' });
    await training.getByRole('button', { name: /Bent-over row/ }).dblclick({ delay: 20 });

    await program.getByRole('group', { name: 'Bench press' }).getByRole('button', { name: 'Remove exercise' }).click();
    await expect(program.getByRole('button', { name: 'Bench press' })).toBeFocused();
    await program.getByRole('button', { name: 'Overhead press' }).click();
    await program.getByRole('button', { name: 'Update workout' }).click();

    await expect(training.getByRole('button', { name: /Bent-over row/ })).toContainText('1 / 3');
    await expect(training.getByRole('button', { name: /Overhead press/ })).toContainText('0 / 3');
    await expect(training.getByRole('button', { name: /Bench press/ })).toHaveCount(0);
  });

  test('the engineering view is switched by keyboard and shows sources and figures', async ({ page }) => {
    await openPage(page);
    const sources = page.getByRole('link', { name: 'Source', exact: true });
    await expect(sources).toHaveCount(0);

    const toggle = page.getByRole('button', { name: 'Engineering view' });
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(sources).toHaveCount(6);
    await expect(sources.first()).toHaveAttribute('href', /^https:\/\/github\.com\/a1exevs\/set-forge\//);
    const figures = page.getByRole('region', { name: 'Measured in this visit' });
    await expect(figures.getByText(/^[\d,]+ ms$/).first()).toBeVisible();

    await figures.getByRole('button', { name: 'Switch off' }).press('Enter');
    await expect(sources).toHaveCount(0);
    await expect(toggle).toBeFocused();
  });

  test('the engineering view keeps its button and the focus in sight and remembers the slowest response', async ({
    page,
  }) => {
    await openPage(page);
    const toggle = page.getByRole('button', { name: 'Engineering view' });
    const figures = page.getByRole('region', { name: 'Measured in this visit' });
    // A slow answer before the figures are on the screen
    await toggle.evaluate(button =>
      button.addEventListener(
        'keydown',
        () => {
          let now = performance.now();
          const end = now + 90;
          while (now < end) {
            now = performance.now();
          }
        },
        { once: true },
      ),
    );
    await toggle.press('Shift');
    await toggle.press('a');

    await toggle.click();
    await expect(figures).toBeVisible();
    await expect(toggle).toBeInViewport({ ratio: 1 });
    const slowest = async (): Promise<number> =>
      parseInt((await figures.getByText('Slowest response').locator('xpath=../dd').textContent()) ?? '', 10);
    await expect.poll(slowest).toBeGreaterThanOrEqual(80);
    await toggle.click();
    await toggle.click();
    await expect.poll(slowest).toBeGreaterThanOrEqual(80);

    await page.evaluate(() => scrollTo(0, 0));
    await page.locator('summary').filter({ hasText: 'English', visible: true }).focus();
    for (let step = 0; step < 30; step++) {
      await page.keyboard.press('Tab');
      const covered = (): Promise<string | null> =>
        page.evaluate(() => {
          const panel = document.querySelector('section[aria-labelledby="figures"]');
          const focused = document.activeElement;
          if (!panel || !focused || panel.contains(focused)) {
            return null;
          }
          return focused.getBoundingClientRect().bottom > panel.getBoundingClientRect().top ? focused.outerHTML : null;
        });
      // The page scrolls to the focus smoothly
      await expect.poll(covered).toBeNull();
    }
  });

  // @invariant workout-session/recap-window
  for (const [date, shown] of [
    ['2026-12-14T12:00:00', 0],
    ['2026-12-15T12:00:00', 1],
    ['2027-01-15T12:00:00', 1],
    ['2027-01-16T12:00:00', 0],
  ] as const) {
    test(`the line about the year recap on ${date.slice(0, 10)}: ${shown}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(date));
      // A recap is for those who have an account
      await page.addInitScript(() => localStorage.setItem('signed-in', '1'));
      await openPage(page);
      await expect(page.getByRole('link', { name: /recap in the app/ })).toHaveCount(shown);
    });
  }
});
