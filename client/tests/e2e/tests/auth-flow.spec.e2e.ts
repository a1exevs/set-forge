import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('Auth register and login', () => {
  test('registers a new user and lands on home', async ({ page }) => {
    const email = `e2e-${randomUUID()}@example.com`;
    const password = '12345678';

    await page.goto('/register');

    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.locator('#auth-password-confirm').fill(password);
    await page.getByRole('checkbox', { name: /consent to the processing/i }).check();
    await page.getByRole('checkbox', { name: /accept the/i }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL('/lists');
    await expect(page.getByText('Workout lists', { exact: true })).toBeVisible();
    await expect(page.getByText('No workout lists yet')).toBeVisible();
  });

  test('logs in an existing user', async ({ page }) => {
    // Seeded through the API so this scenario only covers the login UI path.
    const { email, password } = await seedUser('user');

    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page).toHaveURL('/lists');
    await expect(page.getByText('Workout lists', { exact: true })).toBeVisible();
  });
});
