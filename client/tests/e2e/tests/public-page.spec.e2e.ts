import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('Public page', () => {
  // @invariant session/public-page
  test('greets a guest at the site root and opens the matching form', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/en');
    await expect(page.getByRole('link', { name: /Open app|Go to the app/ }).first()).toBeHidden();
    await page.getByRole('link', { name: 'Create account' }).first().click();
    await expect(page).toHaveURL('/register');

    await page.goto('/');
    await page.getByRole('link', { name: 'Log in' }).first().click();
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
    await expect(page.getByRole('link', { name: 'Log in' })).toHaveCount(0);
    await page
      .getByRole('link', { name: /Open app|Go to the app/ })
      .first()
      .click();

    await expect(page).toHaveURL('/lists');
    await expect(page.getByText('Workout lists', { exact: true })).toBeVisible();
  });

  // @invariant session/public-page
  test('never asks a user with a live session to sign in again', async ({ page, context }) => {
    const { email, password } = await seedUser('user');
    await page.goto('/en?from=letter');
    const app = await context.newPage();
    await app.goto('/login');
    await app.locator('#auth-email').fill(email);
    await app.locator('#auth-password').fill(password);
    await app.getByRole('button', { name: 'Log in' }).click();
    await expect(app).toHaveURL('/lists');

    // The open page follows the sign-in in the other tab
    await expect(page.getByRole('link', { name: /Open app|Go to the app/ }).first()).toBeVisible();

    // A session older than the mark: the page takes its user for a guest, the form does not
    await page.evaluate(() => localStorage.removeItem('signed-in'));
    await page.reload();
    await page.getByRole('link', { name: 'Log in' }).first().click();
    // The dev server alone may take five seconds to load the app
    await expect(page).toHaveURL('/lists', { timeout: 20_000 });
  });

  // @invariant session/public-page
  test('AC-5: the installed app opens the workout lists, also from its old start address', async ({
    page,
    request,
  }) => {
    const manifest = await request.get('/manifest.json');
    expect(await manifest.json()).toMatchObject({ start_url: '/lists', display: 'standalone' });

    // A browser tab cannot be an installed app: only the answer to its display mode is changed
    await page.addInitScript(() => {
      const matchMedia = window.matchMedia.bind(window);
      window.matchMedia = query => matchMedia(query.replace('(display-mode: standalone)', 'all'));
    });
    const { email, password } = await seedUser('user');
    await page.goto('/');
    await expect(page).toHaveURL('/login?redirect=%2Flists');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL('/lists');

    await page.goto('/');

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
    await expect(page.getByRole('link', { name: 'Войти' }).first()).toHaveAttribute('href', '/login');
    await expect(page.getByRole('link', { name: 'Создать аккаунт' }).first()).toHaveAttribute('href', '/register');

    await page.locator('summary').filter({ hasText: 'Русский', visible: true }).click();
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
