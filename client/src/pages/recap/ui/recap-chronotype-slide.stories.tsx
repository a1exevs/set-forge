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

import RecapChronotypeSlide from './recap-chronotype-slide';
import pageClasses from './recap-page.module.scss';
import { buildRecapChartSlides } from '../lib/recap-chart-slides';

type Details = NonNullable<YearRecap['details']>;

type DemoProps = {
  /** Figures that differ from the full year of the fixture. */
  details?: Partial<Details>;
};

// The slide as the page builds it: the figures of the fixture in the toolbar language
const Demo = ({ details }: DemoProps): ReactElement | null => {
  const { t, language } = useT();
  const view = buildRecapChartSlides(
    mockFullYearRecap,
    { ...mockFullYearRecapDetails, ...details },
    t,
    language,
  ).chronotype;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && <RecapChronotypeSlide eyebrow={t('recap.chronotype.eyebrow')} view={view} />}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapChronotypeSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-animation would differ every run: the visual check sees the final frame
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the persona by the usual start hour, the favourite weekday, the starts of every hour growing in and the earliest workout.',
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

/** A night owl: the peak past midnight. */
export const NightMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      chronotype: {
        persona: 'night',
        peakHour: 23,
        favouriteWeekday: 5,
        earliest: { date: '2026-06-02', hour: 9, minute: 15 },
        startsByHour: [6, 3, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 5, 8, 11, 14],
      },
    },
  },
});

/** The upper edge: a start in every hour of the day and a long date. */
export const EveryHourMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      chronotype: {
        persona: 'morning',
        peakHour: 7,
        favouriteWeekday: 2,
        earliest: { date: '2026-09-30', hour: 5, minute: 0 },
        startsByHour: [3, 2, 1, 1, 1, 2, 9, 40, 22, 12, 8, 7, 10, 9, 6, 5, 7, 12, 18, 16, 11, 8, 5, 4],
      },
    },
  },
});
