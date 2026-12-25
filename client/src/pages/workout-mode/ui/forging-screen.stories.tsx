import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { ReactElement } from 'react';

import { mockWorkoutSessions } from 'storybook-dir/fixtures/workout-sessions';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';
import { withTranslate } from 'storybook-dir/with-translate';

import type { ForgedItem } from '@entities/forged-item';
import type { WorkoutSession } from '@entities/workout-session';

import ForgingScreenPresentation from './forging-screen';
import ForgingScreenLogicLayer from './forging-screen-logic-layer';

const ForgingScreen = withTranslate(ForgingScreenPresentation);

const FORGED: ForgedItem = { item: 'battleAxe', metal: 'damask', stage: 'finished', stamp: 'handmade' };

/** The result with nothing moving: what the visual check can compare. */
const renderResultOf = (forged: ForgedItem) => (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: ['/lists'],
    component: (): ReactElement => (
      <ForgingScreen
        forged={forged}
        totalsText="21 · 7 480 · 52"
        step="done"
        isOver
        detailsId="forged-details"
        sceneRef={{ current: null }}
        itemRef={{ current: null }}
        stampRef={{ current: null }}
        titleRef={{ current: null }}
        onSkip={fn()}
        onDismiss={fn()}
        onClose={fn()}
      />
    ),
  });

const renderResult = renderResultOf(FORGED);

const meta = {
  title: 'Pages/ForgingScreen',
  component: ForgingScreenLogicLayer,
} satisfies Meta<typeof ForgingScreenLogicLayer>;

export default meta;

/** The forged item with what the workout was, at 4K. */
export const ResultDesktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderResult });
/** The result on a desktop screen. */
export const ResultDesktop = buildDesktopStoryObj<typeof meta>({ render: renderResult });
/** The result on a tablet. */
export const ResultTablet = buildTabletStoryObj<typeof meta>({ render: renderResult });
/** The result on a phone: the everyday form of the screen. */
export const ResultMobile = buildMobileStoryObj<typeof meta>({ render: renderResult });

/** Work left halfway: no stamp on it. */
export const UnfinishedMobile = buildMobileStoryObj<typeof meta>({
  render: renderResultOf({ ...FORGED, stage: 'unfinished', stamp: null }),
});
/** Less than half of the sets: an ingot. */
export const IngotMobile = buildMobileStoryObj<typeof meta>({
  render: renderResultOf({ ...FORGED, stage: 'ingot', stamp: null }),
});

/** The whole forging, from the ingot to the stamp. */
export const Forging: StoryObj = {
  parameters: { visual: { disableSnapshot: true } },
  render: (): ReturnType<typeof renderWithPageRouter> =>
    renderWithPageRouter({
      initialEntries: ['/lists'],
      component: (): ReactElement => (
        <ForgingScreenLogicLayer forged={FORGED} session={mockWorkoutSessions[1] as WorkoutSession} onClose={fn()} />
      ),
    }),
};
