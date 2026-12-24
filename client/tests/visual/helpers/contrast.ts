import type { Page } from '@playwright/test';
import { source as axeSource } from 'axe-core';

type Theme = 'dark' | 'light';

const THEMES: Theme[] = ['dark', 'light'];

/** One `color-contrast` violation of axe, as a line of the test's message. */
type Violation = { target: string; summary: string };

/** The `color-contrast` violations of the page as it is shown. */
export async function contrastViolations(page: Page): Promise<Violation[]> {
  await page.addScriptTag({ content: axeSource });

  return page.evaluate(async () => {
    type Node = { target: unknown[]; failureSummary?: string };
    type Axe = { run: (context: Document, options: object) => Promise<{ violations: { nodes: Node[] }[] }> };
    const axe = (window as { axe?: Axe }).axe;
    if (!axe) {
      throw new Error('axe is not on the page');
    }
    const { violations } = await axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } });

    return violations.flatMap(({ nodes: failed }) =>
      failed.map(({ target, failureSummary }) => ({ target: target.join(' '), summary: failureSummary ?? '' })),
    );
  });
}

/**
 * The `color-contrast` violations of the open story in both themes: the second theme is set in place through the
 * Storybook channel, unless the story fixes its own theme (`globals.theme`) — its pair story covers the other one.
 */
export async function readContrastViolations(page: Page, storyId: string): Promise<string[]> {
  const pinned = await page.evaluate((id: string) => {
    type Preview = { currentRender?: { story?: { id?: string; storyGlobals?: { theme?: string } } } };
    const story = (window as { __STORYBOOK_PREVIEW__?: Preview }).__STORYBOOK_PREVIEW__?.currentRender?.story;
    if (story?.id !== id) {
      throw new Error(`The rendered story is ${story?.id ?? 'none'}, not ${id}`);
    }
    return story.storyGlobals?.theme !== undefined;
  }, storyId);
  const current = await page.evaluate(() => document.documentElement.dataset['theme']);
  const first = THEMES.find((theme: Theme) => theme === current) ?? 'dark';
  const read = async (theme: Theme): Promise<string[]> =>
    (await contrastViolations(page)).map(
      ({ target, summary }) => `${theme}: ${target} — ${summary.replace(/\s+/g, ' ')}`,
    );
  const violations = await read(first);

  if (!pinned) {
    const second = first === 'dark' ? 'light' : 'dark';
    // A transition would let axe read a color halfway between the themes
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    await page.evaluate((theme: string) => {
      type Channel = { emit: (event: string, payload: object) => void };
      (window as { __STORYBOOK_ADDONS_CHANNEL__?: Channel }).__STORYBOOK_ADDONS_CHANNEL__?.emit('updateGlobals', {
        globals: { theme },
      });
    }, second);
    await page.waitForFunction((theme: string) => document.documentElement.dataset['theme'] === theme, second);
    await page.waitForFunction(() => {
      type Render = { phase?: string };
      const render = (window as { __STORYBOOK_PREVIEW__?: { currentRender?: Render } }).__STORYBOOK_PREVIEW__
        ?.currentRender;

      return render?.phase === 'finished';
    });
    violations.push(...(await read(second)));
  }

  return violations;
}
