import { expect, test } from '@playwright/test';

import { contrastViolations } from 'tests/visual/helpers/contrast';

const WIDTHS = [320, 768, 1440];

test.describe('Look of the public page', () => {
  for (const language of ['en', 'ru']) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${language}, ${colorScheme}: the text meets AA and nothing is cut off`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(`/${language}`);

        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          const cutOff = await page.evaluate(() =>
            [...document.querySelectorAll('h1 span, h2, p, a')]
              .filter(element => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
              .map(({ textContent }) => textContent),
          );
          expect(cutOff, `cut off at ${width}`).toEqual([]);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          ).toBeLessThanOrEqual(0);
        }

        expect(await contrastViolations(page)).toEqual([]);
      });
    }
  }
});
