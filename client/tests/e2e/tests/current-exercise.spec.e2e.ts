import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('The current exercise', () => {
  test('is marked before its first set and gives the mark to the next one without moving a card', async ({ page }) => {
    const { email, password } = await seedUser('data');
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByRole('link', { name: 'Open Leg Day' }).click();
    await page.getByRole('button', { name: 'Start workout' }).click();

    const squat = page.getByRole('button', { name: /^Squat/ });
    const deadlift = page.getByRole('button', { name: /^Romanian Deadlift/ });
    const current = page.locator('main [aria-current="true"]');
    const layout = (): Promise<number[]> =>
      page
        .locator('main')
        .getByRole('button', { name: /sets$/ })
        .evaluateAll(cards =>
          cards.flatMap(card => [card.getBoundingClientRect().height, card.getBoundingClientRect().top + scrollY]),
        );

    await expect(current).toHaveCount(1);
    await expect(current).toHaveAccessibleName(/^Squat: 0 of 5/);
    await expect(squat.getByText('Now', { exact: true })).toBeVisible();
    await expect(deadlift.getByText('Now', { exact: true })).toBeHidden();
    const before = await layout();
    expect(before).toHaveLength(4);

    for (let set = 1; set <= 5; set++) {
      await squat.dblclick();
      await expect(page.getByText(`${set} / 5`, { exact: true })).toBeVisible();
    }

    await expect(current).toHaveCount(1);
    await expect(current).toHaveAccessibleName(/^Romanian Deadlift: 0 of 3/);
    await expect(squat.getByText('Now', { exact: true })).toBeHidden();
    await expect(deadlift.getByText('Now', { exact: true })).toBeVisible();
    await expect(squat.getByText('Completed')).toBeVisible();
    expect(await layout()).toEqual(before);
  });
});
