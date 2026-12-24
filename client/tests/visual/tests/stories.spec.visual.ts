import { test as base, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { readContrastViolations } from 'tests/visual/helpers/contrast';
import { DEFAULT_VIEWPORT, openStory, readStories, readStoryShots, type StoryShot } from 'tests/visual/helpers/stories';

// The default color threshold forgives a faint change of any size (a bone of a skeleton), so a second comparison
// takes every color; its few pixels are for a curve of an icon that the browser smooths differently between runs.
const FAINT_CHANGES = { threshold: 0, maxDiffPixels: 100 };

const test = base.extend<object, { storyShots: Record<string, StoryShot> }>({
  storyShots: [
    async ({ browser }, use, workerInfo) => {
      await use(await readStoryShots(browser, String(workerInfo.project.use.baseURL)));
    },
    // Every worker loads the whole Storybook at once, slow from a disk mounted into Docker
    { scope: 'worker', timeout: 120_000 },
  ],
});

for (const story of readStories()) {
  test(`${story.title} › ${story.name}`, async ({ page, storyShots }) => {
    const shot = storyShots[story.id];
    if (!shot) {
      throw new Error(`Story ${story.id} is in index.json but not in the preview`);
    }
    test.skip(shot.skip, 'visual.disableSnapshot');

    await page.setViewportSize(shot.viewport ?? DEFAULT_VIEWPORT);
    await page.emulateMedia({ reducedMotion: shot.reducedMotion ? 'reduce' : 'no-preference' });
    await openStory(page, story.id);

    // Soft: a story that fails on its image still reports its accessibility tree.
    const image = { fullPage: true, mask: shot.mask.map((selector: string) => page.locator(selector)) };
    await expect.soft(page, 'screenshot').toHaveScreenshot(`${story.id}.png`, image);
    await expect
      .soft(page, 'screenshot, faint changes')
      .toHaveScreenshot(`${story.id}.png`, { ...image, ...FAINT_CHANGES });
    // Compared as text: `toMatchAriaSnapshot` passes a tree that has gained an element.
    const tree = await page.locator('body').ariaSnapshot();
    expect.soft(`${tree}\n`, 'accessibility tree').toMatchSnapshot(`${story.id}.yml`);
    // Last: it switches the theme of the page
    expect(await readContrastViolations(page, story.id), 'color contrast, WCAG 2 AA').toEqual([]);
  });
}

test('every reference belongs to a shot story', ({ storyShots }) => {
  const shot = Object.entries(storyShots)
    .filter(([, { skip }]: [string, StoryShot]) => !skip)
    .map(([id]: [string, StoryShot]) => id);
  const orphansOf = (kind: 'screenshot' | 'snapshot', extension: string): string[] => {
    const expected = new Set(shot.map((id: string) => `${id}${extension}`));

    return readdirSync(dirname(test.info().snapshotPath(`any${extension}`, { kind }))).filter(
      (file: string) => !expected.has(file),
    );
  };

  // A story renamed, deleted or no longer shot leaves its old references behind: delete them with the story
  expect(orphansOf('screenshot', '.png')).toEqual([]);
  expect(orphansOf('snapshot', '.yml')).toEqual([]);
});
