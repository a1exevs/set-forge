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

import RecapMusclesSlide from './recap-muscles-slide';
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
  ).muscles;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && (
          <RecapMusclesSlide eyebrow={t('recap.muscles.eyebrow')} title={t('recap.muscles.title')} view={view} />
        )}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapMusclesSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-animation would differ every run: the visual check sees the final frame
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the muscle groups by their share of the sets, the bars growing in from the hottest to the coldest.',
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

/** One group carried the year: the rest stay cold and empty. */
export const OneGroupMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      muscles: {
        groups: [
          { group: 'legs', sets: 90 },
          { group: 'chest', sets: 0 },
          { group: 'back', sets: 0 },
          { group: 'shoulders', sets: 0 },
          { group: 'arms', sets: 0 },
          { group: 'core', sets: 0 },
        ],
        coldest: ['chest', 'back', 'shoulders', 'arms', 'core'],
      },
    },
  },
});

/** One group with every set: 100% beside five empty bars. */
export const AllInOneMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      muscles: {
        groups: [
          { group: 'shoulders', sets: 4_321 },
          { group: 'chest', sets: 0 },
          { group: 'back', sets: 0 },
          { group: 'legs', sets: 0 },
          { group: 'arms', sets: 0 },
          { group: 'core', sets: 0 },
        ],
        coldest: ['chest', 'back', 'legs', 'arms', 'core'],
      },
    },
  },
});

/** Ties at every level: two hottest, two alike in the middle, two coldest — each pair one shade, one line. */
export const TiesMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      muscles: {
        groups: [
          { group: 'chest', sets: 30 },
          { group: 'legs', sets: 30 },
          { group: 'back', sets: 12 },
          { group: 'arms', sets: 12 },
          { group: 'shoulders', sets: 0 },
          { group: 'core', sets: 0 },
        ],
        coldest: ['shoulders', 'core'],
      },
    },
  },
});

/** Five groups tied at the most sets: all of them the hottest, the longest such line. */
export const TiedMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      muscles: {
        groups: [
          ...(['chest', 'back', 'legs', 'shoulders', 'arms'] as const).map(group => ({ group, sets: 24 })),
          { group: 'core', sets: 0 },
        ],
        coldest: ['core'],
      },
    },
  },
});

/** Every group with as many sets: the load was even, the bars burn alike and no zone is the coldest. */
export const EvenMobile = buildMobileStoryObj<typeof meta>({
  args: {
    details: {
      muscles: {
        groups: (['chest', 'back', 'legs', 'shoulders', 'arms', 'core'] as const).map(group => ({ group, sets: 40 })),
        coldest: [],
      },
    },
  },
});
