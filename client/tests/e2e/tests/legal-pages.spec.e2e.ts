import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';
import { contrastViolations } from 'tests/visual/helpers/contrast';

const DOCUMENTS = [
  { path: '/en/privacy', heading: 'Privacy Policy', effective: 'Effective' },
  { path: '/ru/privacy', heading: 'Политика обработки персональных данных', effective: 'Действует с' },
  { path: '/en/terms', heading: 'Terms of Use', effective: 'Effective' },
  { path: '/ru/terms', heading: 'Пользовательское соглашение', effective: 'Действует с' },
];

test.describe('Legal pages without scripts', () => {
  test.use({ javaScriptEnabled: false, locale: 'ru-RU' });

  // @invariant session/legal-pages
  test('are readable in both languages and lead to each other', async ({ page }) => {
    for (const { path, heading, effective } of DOCUMENTS) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.getByText(new RegExp(`^${effective}.*\\d{4}-\\d{2}-\\d{2}$`))).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(heading));
    }

    await page.locator('summary').filter({ hasText: 'Русский', visible: true }).click();
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en/terms');
    await page.getByRole('article').getByRole('link', { name: 'Privacy Policy' }).first().click();
    await expect(page).toHaveURL('/en/privacy');
  });

  test('open at their former addresses in the language of the browser', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page).toHaveURL('/ru/privacy');
    await page.goto('/terms?from=letter');
    await expect(page).toHaveURL('/ru/terms?from=letter');
  });
});

test.describe('Legal pages and the app', () => {
  test('a consent link opens the document in the language of the app and keeps the form', async ({ page, context }) => {
    await page.addInitScript(() =>
      localStorage.setItem('language-storage', JSON.stringify({ state: { language: 'ru' }, version: 0 })),
    );
    await page.goto('/register');
    await page.locator('#auth-email').fill('typed@example.com');

    const opened = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Политикой обработки персональных данных' }).click();
    const document = await opened;

    await expect(document).toHaveURL('/ru/privacy');
    await expect(document.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#auth-email')).toHaveValue('typed@example.com');
  });

  // @invariant session/reconsent-gate
  test('a document opens from the re-consent gate while the gate waits', async ({ page, context }) => {
    const { email, password } = await seedUser('user');
    // Only the answer about the versions is changed: a raised version is a release, not a state of a user
    await page.route('**/api/1.0/**', async route => {
      const response = await route.fetch();
      const body = await response.text();
      await route.fulfill({
        response,
        body: body.replaceAll('"documentsPendingAcceptance":false', '"documentsPendingAcceptance":true'),
      });
    });
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    const gate = page.getByRole('dialog');
    await expect(gate).toBeVisible();

    const opened = context.waitForEvent('page');
    await gate.getByRole('link', { name: 'Terms of Use' }).click();
    const document = await opened;

    await expect(document).toHaveURL('/en/terms');
    await expect(document.getByRole('heading', { level: 1, name: 'Terms of Use' })).toBeVisible();
    await expect(document.getByRole('dialog')).toHaveCount(0);
    await expect(gate).toBeVisible();
  });

  test('a document stays open in the installed app and leads back to it', async ({ page }) => {
    // A browser tab cannot be an installed app: only the answer to its display mode is changed
    await page.addInitScript(() => {
      const matchMedia = window.matchMedia.bind(window);
      window.matchMedia = query => matchMedia(query.replace('(display-mode: standalone)', 'all'));
    });
    await page.goto('/en/privacy');
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeVisible();

    await page.getByRole('banner').getByRole('link', { name: 'Log in' }).click();

    await expect(page).toHaveURL('/login');
  });
});

test.describe('Unknown address', () => {
  // @invariant session/unknown-address
  test('answers 404 with a page that leads home, in the language of its section', async ({ page }) => {
    for (const [path, language, home] of [
      ['/no-such-page', 'en', 'To the home page'],
      ['/en/no-such-page', 'en', 'To the home page'],
      ['/ru/no/such/page', 'ru', 'На главную'],
      ['/en/404', 'en', 'To the home page'],
    ] as const) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(page).toHaveURL(path);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await page.getByRole('link', { name: home }).click();
      await expect(page).toHaveURL(`/${language}`);
    }
  });
});

test.describe('Look of the legal pages and of the page for an unknown address', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme}: the text meets AA and nothing is cut off`, async ({ page }) => {
      await page.addInitScript(
        chosen => localStorage.setItem('theme-storage', JSON.stringify({ state: { theme: chosen }, version: 0 })),
        theme,
      );
      for (const path of ['/en/terms', '/ru/privacy', '/en/no-such-page', '/ru/no-such-page']) {
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        for (const width of [320, 768, 1440]) {
          await page.setViewportSize({ width, height: 800 });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
            `${path} at ${width}`,
          ).toBeLessThanOrEqual(0);
        }
        expect(await contrastViolations(page), path).toEqual([]);
      }
    });
  }
});
