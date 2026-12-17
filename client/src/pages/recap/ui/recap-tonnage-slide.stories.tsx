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
import RecapTonnageSlide from './recap-tonnage-slide';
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
  ).tonnage;
  return (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        {view && (
          <RecapTonnageSlide eyebrow={t('recap.tonnage.eyebrow')} title={t('recap.tonnage.title')} view={view} />
        )}
      </div>
    </div>
  );
};

const meta = {
  title: 'Pages/RecapTonnageSlide',
  component: Demo,
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final numbers
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A slide of the year recap: the tonnage counting up, weighed in icons of the unit of the interface language.',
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

/** Less than one unit: a share of it, no bodyweight reps. */
export const ShareMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 31_500, zeroWeightReps: 0 } } },
});

/** A sliver of one unit: the outline stays whole, only its bottom is filled. */
export const TinyShareMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 3_200, zeroWeightReps: 0 } } },
});

/** More units than icons: the rest as a number. */
export const OverflowMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 2_480_000, zeroWeightReps: 640 } } },
});

/** Exactly two units: whole icons only, no partial one. */
export const WholeUnitsMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 404_000, zeroWeightReps: 0 } } },
});

/** Exactly as many units as icons: no overflow yet. */
export const FullRowMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 2_020_000, zeroWeightReps: 0 } } },
});

/** The upper edge: a five-digit tonnage, a five-digit number of bodyweight reps and the overflow. */
export const HeaviestMobile = buildMobileStoryObj<typeof meta>({
  args: { details: { tonnage: { kilograms: 12_345_000, zeroWeightReps: 98_765 } } },
});
