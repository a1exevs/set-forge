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
import RecapStreakSlide from './recap-streak-slide';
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
  ).streak;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && <RecapStreakSlide eyebrow={t('recap.streak.eyebrow')} title={t('recap.streak.title')} view={view} />}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapStreakSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-animation would differ every run: the visual check sees the final frame
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the longest run of weeks in a row, one chain link a week appearing one after another.',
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

/** A run longer than the chain: the rest as a number. */
export const LongMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { streak: { weeks: 31, from: '2026-02-02', to: '2026-09-06' } } },
});

/** A single week. */
export const OneWeekMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { streak: { weeks: 1, from: '2026-11-30', to: '2026-12-06' } } },
});

/** Exactly as many weeks as links: no overflow yet. */
export const FullChainMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { streak: { weeks: 16, from: '2026-05-04', to: '2026-08-23' } } },
});

/** The upper edge: every week of the year in a row. */
export const WholeYearMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { streak: { weeks: 53, from: '2026-01-01', to: '2026-12-31' } } },
});
