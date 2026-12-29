import { type Browser, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { STORYBOOK_STATIC_DIR } from './storybook-server';

export type StoryEntry = {
  id: string;
  title: string;
  name: string;
};

export type ViewportSize = {
  width: number;
  height: number;
};

export type StoryShot = {
  viewport: ViewportSize | null;
  reducedMotion: boolean;
  skip: boolean;
  mask: string[];
};

/** Size of the page for a story that declares no viewport. */
export const DEFAULT_VIEWPORT: ViewportSize = { width: 1200, height: 800 };

type IndexEntry = StoryEntry & { type: string };

/** The stories of the built Storybook, read synchronously: Playwright declares the tests before any setup runs. */
export function readStories(): StoryEntry[] {
  const index = JSON.parse(readFileSync(join(STORYBOOK_STATIC_DIR, 'index.json'), 'utf8')) as {
    entries: Record<string, IndexEntry>;
  };

  return Object.values(index.entries)
    .filter((entry: IndexEntry) => entry.type === 'story')
    .map(({ id, title, name }: IndexEntry) => ({ id, title, name }));
}

/**
 * How each story is shot, from its parameters: the size of `viewport.defaultViewport` (`build*StoryObj`) and the
 * `visual` parameter (storybook rule, Visual check).
 */
export async function readStoryShots(browser: Browser, baseURL: string): Promise<Record<string, StoryShot>> {
  const page = await browser.newPage();
  try {
    await page.goto(`${baseURL}/iframe.html`);
    await page.waitForFunction(() => '__STORYBOOK_PREVIEW__' in window);

    return await page.evaluate(async () => {
      type Viewports = Record<string, { styles?: { width?: string; height?: string } } | undefined>;
      type Parameters = {
        viewport?: { defaultViewport?: string; viewports?: Viewports };
        visual?: { prefersReducedMotion?: string; disableSnapshot?: boolean; mask?: string[] };
      };
      type Preview = { ready: () => Promise<void>; extract: () => Promise<object> };
      const preview = (window as { __STORYBOOK_PREVIEW__?: Preview }).__STORYBOOK_PREVIEW__;
      if (!preview) {
        throw new Error('No Storybook preview on the page');
      }
      await preview.ready();
      const stories = (await preview.extract()) as Record<string, { parameters: Parameters }>;
      const shots: Record<string, StoryShot> = {};
      for (const [id, { parameters }] of Object.entries(stories)) {
        const styles = parameters.viewport?.viewports?.[parameters.viewport.defaultViewport ?? '']?.styles;
        const width = parseInt(styles?.width ?? '', 10);
        const height = parseInt(styles?.height ?? '', 10);
        shots[id] = {
          viewport: width > 0 && height > 0 ? { width, height } : null,
          reducedMotion: parameters.visual?.prefersReducedMotion === 'reduce',
          skip: parameters.visual?.disableSnapshot === true,
          mask: parameters.visual?.mask ?? [],
        };
      }

      return shots;
    });
  } finally {
    await page.close();
  }
}

/** Opens a story alone and waits until it has rendered and its `play` has finished; a render error fails it. */
export async function openStory(page: Page, id: string): Promise<void> {
  await page.goto(`/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`);
  await page.waitForFunction((storyId: string) => {
    const render = (window as { __STORYBOOK_PREVIEW__?: { currentRender?: { id?: string; phase?: string } } })
      .__STORYBOOK_PREVIEW__?.currentRender;

    return render?.id === storyId && render.phase === 'finished';
  }, id);
  const error = await page.evaluate(() =>
    document.body.classList.contains('sb-show-errordisplay')
      ? (document.querySelector('#error-message')?.textContent ?? 'render error')
      : null,
  );
  if (error) {
    throw new Error(`Story ${id} failed to render: ${error}`);
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // A click in `play` hovers its button, and whether the browser then reports its own pointer over the page is a
  // race: the event that ends a hover is sent here, so no shot depends on it
  await page.evaluate(() => {
    document.body.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  });
}
