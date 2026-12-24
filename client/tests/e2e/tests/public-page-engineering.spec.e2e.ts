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
    await program.getByRole('button', { name: 'Update the workout' }).click();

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

  // @invariant workout-session/recap-window
  for (const [date, shown] of [
    ['2026-12-14T12:00:00', 0],
    ['2026-12-15T12:00:00', 1],
    ['2027-01-15T12:00:00', 1],
    ['2027-01-16T12:00:00', 0],
  ] as const) {
    test(`the line about the year recap on ${date.slice(0, 10)}: ${shown}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(date));
      await openPage(page);
      await expect(page.getByRole('link', { name: /Your 2026 in workouts/ })).toHaveCount(shown);
    });
  }
});
