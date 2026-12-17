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
import RecapProgressSlide from './recap-progress-slide';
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
  ).progress;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && <RecapProgressSlide eyebrow={t('recap.progress.eyebrow')} view={view} />}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapProgressSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-animation would differ every run: the visual check sees the final frame
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the exercise whose weight grew most, with the line of its best weight month by month drawing itself in.',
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

/** Months without the exercise: the line joins the months it was done in. */
export const GapsMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      progress: {
        name: 'Overhead Press',
        fromKilograms: 30,
        toKilograms: 42.5,
        fromMonth: 2,
        toMonth: 10,
        monthlyMaxKilograms: [null, 30, null, 32.5, null, null, 37.5, null, null, 42.5, null, null],
      },
    },
  },
});

/** The upper edge: a long name, heavy weights and only the first and the last month with data. */
export const LongNameHeavyMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      progress: {
        name: 'Trap Bar Deadlift from Blocks with Chains',
        fromKilograms: 250,
        toKilograms: 302.5,
        fromMonth: 1,
        toMonth: 12,
        monthlyMaxKilograms: [250, null, null, null, null, null, null, null, null, null, null, 302.5],
      },
    },
  },
});
