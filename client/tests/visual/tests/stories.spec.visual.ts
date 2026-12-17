import { test as base, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { DEFAULT_VIEWPORT, openStory, readStories, readStoryShots, type StoryShot } from 'tests/visual/helpers/stories';

const test = base.extend<object, { storyShots: Record<string, StoryShot> }>({
  storyShots: [
    async ({ browser }, use, workerInfo) => {
      await use(await readStoryShots(browser, String(workerInfo.project.use.baseURL)));
    },
    { scope: 'worker' },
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

    await expect(page).toHaveScreenshot(`${story.id}.png`, {
      fullPage: true,
      mask: shot.mask.map((selector: string) => page.locator(selector)),
    });
  });
}

test('every reference image belongs to a shot story', ({ storyShots }) => {
  const shot = new Set(
    Object.entries(storyShots)
      .filter(([, { skip }]: [string, StoryShot]) => !skip)
      .map(([id]: [string, StoryShot]) => `${id}.png`),
  );
  const orphans = readdirSync(dirname(test.info().snapshotPath('any.png'))).filter((file: string) => !shot.has(file));

  // A story renamed, deleted or no longer shot leaves its old image behind: delete it with the story
  expect(orphans).toEqual([]);
});
