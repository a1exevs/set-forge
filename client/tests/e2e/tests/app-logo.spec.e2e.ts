import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('The logo of the app', () => {
  test('leads to the lists from every other screen by a press and by a key, and is a picture there', async ({
    page,
  }) => {
    const { email, password } = await seedUser('data');
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/lists');

    const logo = page.getByRole('link', { name: 'Back to Home' });
    await expect(page.getByText('Workout lists', { exact: true })).toBeVisible();
    await expect(logo).toHaveCount(0);

    for (const path of ['/history', '/profile', '/settings']) {
      await page.goto(path);
      await logo.click();
      await expect(page).toHaveURL('/lists');
    }

    await page.goto('/history');
    await logo.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/lists');

    // The pressed area is larger than the icon: a press just outside of it counts too
    await page.goto('/profile');
    const icon = await logo.boundingBox();
    if (!icon) {
      throw new Error('The logo is not on the screen');
    }
    await page.mouse.click(icon.x + icon.width / 2, icon.y - 1);
    await expect(page).toHaveURL('/lists');
  });
});
