import type { Meta } from '@storybook/react';
import { fn } from '@storybook/test';
import type { JSX } from 'react';

import { mockEmptyYearRecap, mockFullYearRecap, mockStarterYearRecap } from 'storybook-dir/fixtures/year-recaps';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';

import type { YearRecap } from '@entities/workout-session';
import { useT } from '@shared/lib';

import RecapPage from './recap-page';
import RecapPageLogicLayer from './recap-page-logic-layer';
import { buildRecapChartSlides } from '../lib/recap-chart-slides';
import { buildRecapNumberSlides } from '../lib/recap-number-slides';
import { buildRecapSummary } from '../lib/recap-summary';
import { buildRecapSlides } from '../model/recap-slides';

type StateProps = {
  year?: number | null;
  recap?: YearRecap | null;
  isError?: boolean;
  loading?: boolean;
};

const renderRecapPage =
  ({ year = 2026, recap = mockFullYearRecap, isError = false, loading = false }: StateProps = {}) =>
  (): ReturnType<typeof renderWithPageRouter> =>
    renderWithPageRouter({
      initialEntries: ['/recap'],
      component: function RecapPageStory(): JSX.Element {
        // The story follows the toolbar language like the page does
        const { t, language } = useT();
        return (
          <RecapPage
            t={t}
            language={language}
            year={year}
            loadingPhase={loading ? 'skeleton' : 'content'}
            isError={isError}
            recap={recap}
            slides={recap ? buildRecapSlides(recap) : []}
            summary={recap?.details ? buildRecapSummary(recap, recap.details, t, language) : null}
            numbers={recap?.details ? buildRecapNumberSlides(recap, recap.details, t, language) : null}
            charts={recap?.details ? buildRecapChartSlides(recap, recap.details, t, language) : null}
            positionLabel={(current: number, total: number): string => t('recap.position', { current, total })}
            onClose={fn()}
          />
        );
      },
    });

const meta = {
  title: 'Pages/RecapPage',
  component: RecapPageLogicLayer,
  parameters: {
    // The cover animates and its sparks fall at random: the final frame, with the sparks masked out
    visual: { prefersReducedMotion: 'reduce', mask: ['canvas'] },
  },
} satisfies Meta<typeof RecapPageLogicLayer>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** The full version opens on the cover. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderRecapPage() });
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderRecapPage() });
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderRecapPage() });
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderRecapPage() });

/** The same cover in the light theme: the forge by day. */
export const LightDesktop = { ...buildDesktopStoryObj<typeof meta>({ render: renderRecapPage() }), ...LIGHT };
/** The light cover on a phone. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>({ render: renderRecapPage() }), ...LIGHT };

/** One or two workouts: the cover and the starter slide. */
export const StarterMobile = buildMobileStoryObj<typeof meta>({
  render: renderRecapPage({ recap: mockStarterYearRecap }),
});

/** No workout this year: nothing to sum up. */
export const EmptyMobile = buildMobileStoryObj<typeof meta>({ render: renderRecapPage({ recap: mockEmptyYearRecap }) });

/** Outside 15 December – 15 January: the recap is not available and nothing is loaded. */
export const UnavailableDesktop = buildDesktopStoryObj<typeof meta>({
  render: renderRecapPage({ year: null, recap: null }),
});
export const UnavailableMobile = buildMobileStoryObj<typeof meta>({
  render: renderRecapPage({ year: null, recap: null }),
});

/** The recap request failed. */
export const ErrorMobile = buildMobileStoryObj<typeof meta>({
  render: renderRecapPage({ recap: null, isError: true }),
});

/** The recap is on its way. */
export const LoadingMobile = buildMobileStoryObj<typeof meta>({
  render: renderRecapPage({ recap: null, loading: true }),
});
