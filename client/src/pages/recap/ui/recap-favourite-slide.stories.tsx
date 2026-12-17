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

import RecapFavouriteSlide from './recap-favourite-slide';
import pageClasses from './recap-page.module.scss';
import { buildRecapNumberSlides } from '../lib/recap-number-slides';

type Details = NonNullable<YearRecap['details']>;

type DemoProps = {
  /** Figures that differ from the full year of the fixture. */
  details?: Partial<Details>;
};

// The slide as the page builds it: the figures of the fixture in the toolbar language
const Demo = ({ details }: DemoProps): ReactElement | null => {
  const { t, language } = useT();
  const view = buildRecapNumberSlides(
    mockFullYearRecap,
    { ...mockFullYearRecapDetails, ...details },
    t,
    language,
  ).favourite;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && (
          <RecapFavouriteSlide
            eyebrow={t('recap.favourite.eyebrow')}
            title={t('recap.favourite.title')}
            runnersUpTitle={t('recap.favourite.runnersUpTitle')}
            view={view}
          />
        )}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapFavouriteSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final numbers
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the exercise done most often with its workouts and sets, and up to three runners-up.',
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

/** A long name and nothing after it. */
export const AloneMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      favourite: { name: 'Romanian Deadlift with Dumbbells', workouts: 3, sets: 9, runnersUp: [] },
    },
  },
});

/** The upper edge: long names everywhere and four-digit figures. */
export const LongNamesMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      favourite: {
        name: 'Incline Dumbbell Bench Press with a Pause at the Bottom',
        workouts: 1_234,
        sets: 9_876,
        runnersUp: [
          { name: 'Bulgarian Split Squat with Dumbbells and a Long Name', workouts: 1_111 },
          { name: 'Single-Arm Cable Lateral Raise Behind the Back', workouts: 1_010 },
          { name: 'Hanging Leg Raise', workouts: 999 },
        ],
      },
    },
  },
});
