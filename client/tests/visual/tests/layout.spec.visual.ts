import { expect, type Locator, type Page, test } from '@playwright/test';

import { openStory } from 'tests/visual/helpers/stories';

type Box = NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>;

const PHONE = { width: 375, height: 800 };

async function boxIn(page: Page, storyId: string, find: (page: Page) => Locator): Promise<Box> {
  await openStory(page, storyId);
  const box = await find(page).boundingBox();
  if (!box) {
    throw new Error(`Nothing to measure in ${storyId}`);
  }
  return box;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('the finished message takes the place of the Finish button', async ({ page }) => {
  const button = await boxIn(page, 'pages-workoutmodepage--training-mobile', p =>
    p.getByRole('button', { name: 'Finish workout' }),
  );
  const message = await boxIn(page, 'pages-workoutmodepage--finished-mobile', p =>
    p.getByRole('status').filter({ hasText: 'Workout completed' }),
  );

  expect(message.height).toBeCloseTo(button.height, 1);
  expect(message.y).toBeCloseTo(button.y, 1);
});

test('an exercise card keeps its height when its last set is done', async ({ page }) => {
  const card = (p: Page): Locator => p.getByRole('button', { name: 'Bench Press' });
  const inProgress = await boxIn(page, 'entities-workoutsessionexercisecard--in-progress-mobile', card);
  const completed = await boxIn(page, 'entities-workoutsessionexercisecard--completed-mobile', card);

  expect(completed.height).toBeCloseTo(inProgress.height, 1);
});

test('the exercises of the workout preview stand where its skeleton shows them', async ({ page }) => {
  const exercises = (p: Page): Locator => p.locator('[class*="previewExerciseList"]');
  const skeleton = await boxIn(page, 'pages-workoutmodepageskeleton--mobile', exercises);
  const preview = await boxIn(page, 'pages-workoutmodepage--preview-mobile', exercises);

  expect(preview.y).toBeCloseTo(skeleton.y, 1);
});

test('a workout of the history takes the place of its skeleton', async ({ page }) => {
  const rowIn = async (storyId: string): Promise<{ height: number; textStart: number }> => {
    const row = await boxIn(page, storyId, p => p.locator('[class*="_record_"]').first());
    const text = await page.locator('[class*="_info_"]').first().boundingBox();
    return { height: row.height, textStart: (text?.x ?? 0) - row.x };
  };
  const skeleton = await rowIn('pages-historypageskeleton--mobile');
  const workout = await rowIn('pages-historypage--mobile');

  // The height of a line of small text differs by a pixel or two between the fonts of the systems
  expect(Math.abs(workout.height - skeleton.height)).toBeLessThan(6);
  expect(workout.textStart).toBeCloseTo(skeleton.textStart, 1);
});
