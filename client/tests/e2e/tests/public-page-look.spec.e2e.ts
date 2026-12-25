import { expect, test } from '@playwright/test';

import { contrastViolations } from 'tests/visual/helpers/contrast';

const WIDTHS = [320, 768, 1440];

test.describe('Look of the public page', () => {
  test('the page and the sign-in form look like one product', async ({ page }) => {
    const look = (selector: string, properties: string[]): Promise<string[]> =>
      page
        .locator(selector)
        .first()
        .evaluate((element, names) => names.map(name => getComputedStyle(element).getPropertyValue(name)), properties);
    const button = ['background-color', 'color', 'border-radius', 'font-family'];

    await page.goto('/en');
    const header = page.getByRole('banner');
    // A phone has room for the mark of the brand only
    const brand = header.getByText('Set Forge', { exact: true }).or(header.getByRole('img', { name: 'Set Forge' }));
    await expect(brand.filter({ visible: true })).toHaveCount(1);
    const pageLook = [await look('html', ['background-color']), await look('a[href="/register"]', button)];

    await page.getByRole('link', { name: 'Log in' }).first().click();
    await expect(page.locator('#auth-email')).toBeVisible({ timeout: 20_000 });
    // Off the button the click of the link left the pointer on
    await page.mouse.move(0, 0);
    await expect
      .poll(async () => [await look('html', ['background-color']), await look('button[type="submit"]', button)])
      .toEqual(pageLook);
  });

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

  test('the text of a hovered button meets AA on the plates with a color of their own', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en');
    // A transition would let axe read a color halfway to the hovered one
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    const training = page.getByRole('region', { name: 'Strike by strike' });
    for (const [name, sets] of [
      [/Bench press/, 1],
      [/Bent-over row/, 3],
      [/Biceps curl/, 2],
    ] as const) {
      for (let set = 0; set < sets; set++) {
        await training.getByRole('button', { name }).dblclick({ delay: 20 });
      }
    }

    for (const name of ['Train again', 'Save as a file']) {
      const button = page.getByRole('button', { name });
      const colorOf = (): Promise<string> => button.evaluate(element => getComputedStyle(element).backgroundColor);
      const atRest = await colorOf();
      await button.hover();
      await expect.poll(colorOf, name).not.toBe(atRest);
      expect(await contrastViolations(page), name).toEqual([]);
    }
  });

  for (const language of ['en', 'ru']) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${language}, ${theme}: the text meets AA and nothing is cut off`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.addInitScript(
          chosen => localStorage.setItem('theme-storage', JSON.stringify({ state: { theme: chosen }, version: 0 })),
          theme,
        );
        await page.goto(`/${language}`);

        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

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
