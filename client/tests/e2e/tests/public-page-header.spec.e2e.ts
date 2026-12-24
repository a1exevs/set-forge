import { expect, test } from '@playwright/test';

test.describe('Header of the public page', () => {
  test('leads to a section and leaves its heading in sight', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en');
    const header = page.getByRole('banner');
    await header.getByRole('link', { name: 'Questions' }).click();

    const heading = page.getByRole('heading', { name: 'Questions before the first strike' });
    await expect(heading).toBeInViewport();
    await expect(header.getByRole('link', { name: 'Create account' })).toBeInViewport();
    const bottom = await header.evaluate(element => element.getBoundingClientRect().bottom);
    const top = await heading.evaluate(element => element.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(bottom);
  });

  test('keeps both ways in at hand on a phone and shows no phone there', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/en');
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();

    await expect(page.getByRole('banner').getByRole('link', { name: 'Log in' })).toBeInViewport();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Create account' })).toBeInViewport();
    await expect(page.getByRole('group', { name: 'The workout as the app shows it' })).toBeHidden();
  });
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
