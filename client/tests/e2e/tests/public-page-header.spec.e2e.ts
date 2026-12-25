import { expect, test } from '@playwright/test';

test.describe('Header of the public page', () => {
  test('leads to a section and leaves its heading in sight', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en');
    const header = page.getByRole('banner');
    await header.getByRole('link', { name: 'Questions' }).click();

    const heading = page.getByRole('heading', { name: 'Questions' });
    await expect(heading).toBeInViewport();
    await expect(header.getByRole('link', { name: 'Create account' })).toBeInViewport();
    const bottom = await header.evaluate(element => element.getBoundingClientRect().bottom);
    const top = await heading.evaluate(element => element.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(bottom);
  });

  test('leads to a section while the scripts of the page are still coming', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.route('**/_next/**/*.js', async route => {
      await new Promise(resolve => setTimeout(resolve, 300));
      await route.continue();
    });
    await page.goto('/en', { waitUntil: 'commit' });
    await page.getByRole('banner').getByRole('link', { name: 'Questions' }).click();

    await expect(page.getByRole('heading', { name: 'Questions' })).toBeInViewport();
  });

  test('keeps both ways in at hand on a phone and shows no phone there', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/en');
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();

    await expect(page.getByRole('banner').getByRole('link', { name: 'Log in' })).toBeInViewport();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Create account' })).toBeInViewport();
    await expect(page.getByRole('group', { name: 'The workout as the app shows it' })).toBeHidden();
  });

  for (const width of [320, 1280]) {
    test(`lists the languages and closes the list from the keyboard and outside, ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/en');
      const trigger = page.locator('summary').filter({ hasText: 'English', visible: true });
      const russian = page.getByRole('link', { name: 'Русский' });
      await expect(russian).toBeHidden();

      await trigger.click();
      await expect(russian).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
      await expect(russian).toBeHidden();
      await expect(trigger).toBeFocused();

      await trigger.press('Enter');
      await expect(russian).toBeVisible();
      await page.mouse.click(width - 10, 600);
      await expect(russian).toBeHidden();

      await trigger.click();
      await russian.click();
      await expect(page).toHaveURL('/ru');
    });
  }
});

test.describe('Answers of the public page without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('open by a click', async ({ page }) => {
    await page.goto('/en');
    const answer = page.getByText('There is no paid plan', { exact: false });
    await expect(answer).toBeHidden();

    await page.getByText('How much does it cost?').click();

    await expect(answer).toBeVisible();
  });
});
