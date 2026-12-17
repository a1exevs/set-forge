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
import RecapTimeSlide from './recap-time-slide';
import { buildRecapNumberSlides } from '../lib/recap-number-slides';

type Details = NonNullable<YearRecap['details']>;

type DemoProps = {
  /** Figures that differ from the full year of the fixture. */
  details?: Partial<Details>;
};

// The slide as the page builds it: the figures of the fixture in the toolbar language
const Demo = ({ details }: DemoProps): ReactElement | null => {
  const { t, language } = useT();
  const view = buildRecapNumberSlides(mockFullYearRecap, { ...mockFullYearRecapDetails, ...details }, t, language).time;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && <RecapTimeSlide eyebrow={t('recap.time.eyebrow')} title={t('recap.time.title')} view={view} />}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapTimeSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final numbers
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the hours in the gym counting up, and as many film reels as screenings of a film of the interface language.',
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

/** A short year: a share of one screening. */
export const ShareMobile = buildMobileStoryObj<typeof meta>({ args: { details: { minutes: 95 } } });

/** A few screenings: whole frames and the last one cut to its share. */
export const PartMobile = buildMobileStoryObj<typeof meta>({ args: { details: { minutes: 450 } } });

/** More screenings than reels: the rest as a number. */
export const OverflowMobile = buildMobileStoryObj<typeof meta>({ args: { details: { minutes: 14_200 } } });

/** Exactly as many screenings as reels: no overflow yet. */
export const FullReelsMobile = buildMobileStoryObj<typeof meta>({ args: { details: { minutes: 60 * 184 } } });

/** The upper edge: a four-digit number of hours and the overflow. */
export const LongestMobile = buildMobileStoryObj<typeof meta>({ args: { details: { minutes: 599_940 } } });
