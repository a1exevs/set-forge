import { expect, test } from '@playwright/test';

import { seedUser } from 'tests/e2e/helpers/seeded-user';

test.describe('The forged item', () => {
  test('a workout done by half leaves an unfinished item, and the history shows the same one', async ({
    page,
    hasTouch,
  }) => {
    const { email, password } = await seedUser('data');
    await page.goto('/login');
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();

    await page.getByRole('link', { name: 'Open Leg Day' }).click();
    await page.getByRole('button', { name: 'Start workout' }).click();
    // Half of the eight sets of the list
    for (let set = 1; set <= 4; set++) {
      await page.getByRole('button', { name: /^Squat/ }).dblclick();
      await expect(page.getByText(`${set} / 5`, { exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'Finish workout' }).click();
    await page.getByRole('button', { name: 'Finish', exact: true }).click();

    const screen = page.getByRole('dialog', { name: 'Workout completed' });
    // The place of a button that is not shown yet: the tap shows the result and presses nothing
    const button = await screen.getByRole('link', { name: 'View history', includeHidden: true }).boundingBox();
    if (!button) {
      throw new Error('The place of the button is not laid out yet');
    }
    const [x, y] = [button.x + button.width / 2, button.y + button.height / 2];
    await (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    const title = screen.getByRole('heading', { name: /^Unfinished: / });
    await expect(title).toBeFocused();
    await expect(screen.getByText(/^Sets: 4 · 2,000 kg/)).toBeVisible();
    const item = await title.innerText();

    await screen.getByRole('link', { name: 'View history' }).click();
    await expect(page).toHaveURL('/history');
    await expect(page.getByText(item).first()).toBeVisible();
  });
});
