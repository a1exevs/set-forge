import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('Public page', () => {
  // @invariant session/public-page
  test('greets a guest at the site root and opens the matching form', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/en');
    await expect(page.getByRole('link', { name: 'Go to the app' })).toBeHidden();
    await page.getByRole('link', { name: 'Create account' }).click();
    await expect(page).toHaveURL('/register');

    await page.goto('/');
    await page.getByRole('link', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('offers the way into the app while the visitor is signed in', async ({ page }) => {
    const { email, password } = await seedUser('user');
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/lists');

    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Log in' })).toBeHidden();
    await page.getByRole('link', { name: 'Go to the app' }).click();

    await expect(page).toHaveURL('/lists');
    await expect(page.getByText('Workout lists', { exact: true })).toBeVisible();
  });
});

test.describe('Public page for a Russian browser without scripts', () => {
  test.use({ locale: 'ru-RU', javaScriptEnabled: false });

  test('is in Russian, leads to the forms and offers English', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/ru');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Войти' })).toHaveAttribute('href', '/login');
    await expect(page.getByRole('link', { name: 'Создать аккаунт' })).toHaveAttribute('href', '/register');

    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
