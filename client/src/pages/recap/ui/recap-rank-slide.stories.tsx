import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import { mockFullYearRecap, mockFullYearRecapDetails } from 'storybook-dir/fixtures/year-recaps';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import type { YearRecap } from '@entities/workout-session';
import { useT } from '@shared/lib';

import pageClasses from './recap-page.module.scss';
import RecapRankSlide from './recap-rank-slide';
import { buildRecapNumberSlides } from '../lib/recap-number-slides';

type Details = NonNullable<YearRecap['details']>;

type DemoProps = {
  /** Figures that differ from the full year of the fixture. */
  details?: Partial<Details>;
  /** The completed workouts of the year, when they differ from the fixture. */
  workouts?: number;
};

// The slide as the page builds it: the figures of the fixture in the toolbar language
const Demo = ({ details, workouts }: DemoProps): ReactElement | null => {
  const { t, language } = useT();
  const view = buildRecapNumberSlides(
    { ...mockFullYearRecap, workouts: workouts ?? mockFullYearRecap.workouts },
    { ...mockFullYearRecapDetails, ...details },
    t,
    language,
  ).rank;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && <RecapRankSlide eyebrow={t('recap.rank.eyebrow')} view={view} />}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapRankSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final numbers
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the rank of the year on the ladder of all ranks, and the workouts left to the next one.',
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** A full year of the fixture. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** The forge by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), ...LIGHT };

/** Below the first threshold: no rank yet, only the workouts left to it. */
export const NoRankMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { rank: { current: null, next: 'apprentice', workoutsToNext: 6 } } },
});

/** The top rank: nothing left to reach. */
export const LegendMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { rank: { current: 'forge-legend', next: null, workoutsToNext: null } } },
});

/** The upper edge: the top rank with a four-digit count of workouts. */
export const LegendBusiestMobile = buildMobileStoryObj<typeof meta>({
  args: { workouts: 1_234, details: { rank: { current: 'forge-legend', next: null, workoutsToNext: null } } },
});
