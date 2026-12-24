import { expect, test } from '@playwright/test';

import { contrastViolations } from 'tests/visual/helpers/contrast';

const WIDTHS = [320, 768, 1440];

test.describe('Look of the public page', () => {
  test('the lines of the Russian headline never touch', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ru');

    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      // The ink of each line as the canvas measures it, from the baseline the layout gave the line
      const gap = await page.evaluate(async () => {
        await document.fonts.ready;
        const context = document.createElement('canvas').getContext('2d');
        const [tall, flat] = [...document.querySelectorAll('h1 span')].map(line => {
          const { fontWeight, fontSize, fontFamily, fontStretch } = getComputedStyle(line);
          const baseline = document.createElement('i');
          baseline.style.cssText = 'display:inline-block';
          line.append(baseline);
          const bottom = baseline.getBoundingClientRect().bottom;
          baseline.remove();
          if (!context) {
            throw new Error('no canvas');
          }
          context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
          context.canvas.style.fontStretch = fontStretch;
          const ink = context.measureText((line.textContent ?? '').toUpperCase());
          return {
            top: bottom - ink.actualBoundingBoxAscent,
            bottom: bottom + ink.actualBoundingBoxDescent,
            size: parseFloat(fontSize),
          };
        });
        return tall && flat ? (flat.top - tall.bottom) / tall.size : 0;
      });
      expect(gap, `between the lines at ${width}`).toBeGreaterThan(0.05);
    }
  });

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
