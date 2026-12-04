import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import pageClasses from './recap-page.module.scss';
import RecapSummarySlide from './recap-summary-slide';

const meta = {
  title: 'Pages/RecapSummarySlide',
  component: RecapSummarySlide,
  args: {
    eyebrow: 'Your card',
    summary: {
      heading: 'Forge 2026',
      rank: 'Master armourer',
      items: [
        { key: 'workouts', label: 'Workouts', value: '148' },
        { key: 'tonnage', label: 'Tonnage', value: '412 t' },
        { key: 'time', label: 'In the gym', value: '131 h' },
        { key: 'streak', label: 'Streak', value: '14 weeks' },
        { key: 'favourite', label: 'Favourite', value: 'Bench Press' },
        { key: 'growth', label: 'Growth', value: 'Barbell Squat +25 kg' },
      ],
    },
  },
  render: (args): ReactElement => (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        <RecapSummarySlide {...args} />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'The last slide of the year recap: the rank and the figures on one card.' } },
  },
} satisfies Meta<typeof RecapSummarySlide>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** Every figure of a full year. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** The forge by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), ...LIGHT };

/** A short year: no rank yet, no weights, no growth. */
export const FewFiguresMobile = buildMobileStoryObj<typeof meta>({
  args: {
    eyebrow: 'Your card',
    summary: {
      heading: 'Forge 2026',
      rank: '6 workouts to Apprentice',
      items: [
        { key: 'workouts', label: 'Workouts', value: '4' },
        { key: 'time', label: 'In the gym', value: '3.5 h' },
        { key: 'streak', label: 'Streak', value: '2 weeks' },
      ],
    },
  },
});

/** The upper edge: long names and big figures on every line of the card. */
export const LongestMobile = buildMobileStoryObj<typeof meta>({
  args: {
    eyebrow: 'Your card',
    summary: {
      heading: 'Forge 2026',
      rank: 'Forge legend',
      items: [
        { key: 'workouts', label: 'Workouts', value: '1,234' },
        { key: 'tonnage', label: 'Tonnage', value: '12,345 t' },
        { key: 'time', label: 'In the gym', value: '9,999 h' },
        { key: 'streak', label: 'Streak', value: '53 weeks' },
        { key: 'favourite', label: 'Favourite', value: 'Incline Dumbbell Bench Press with a Pause at the Bottom' },
        { key: 'growth', label: 'Growth', value: 'Trap Bar Deadlift from Blocks with Chains +52.5 kg' },
      ],
    },
  },
});
