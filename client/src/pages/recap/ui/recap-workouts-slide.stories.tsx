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
import RecapWorkoutsSlide from './recap-workouts-slide';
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
  ).workouts;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && (
          <RecapWorkoutsSlide eyebrow={t('recap.workouts.eyebrow')} title={t('recap.workouts.title')} view={view} />
        )}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapWorkoutsSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final numbers
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the workouts of the year counting up, and a cell per week lit for a week with a workout.',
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

/** The year so far in December: fewer weeks, a few of them active. */
export const DecemberMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { weeks: { active: 3, total: 50, activeWeekIndexes: [0, 24, 49] } } },
});

/** The upper edge: a four-digit count and every one of the 53 weeks lit. */
export const BusiestMobile = buildMobileStoryObj<typeof meta>({
  args: {
    workouts: 1_234,
    details: {
      weeks: {
        active: 53,
        total: 53,
        activeWeekIndexes: [
          0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
          30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
        ],
      },
    },
  },
});
