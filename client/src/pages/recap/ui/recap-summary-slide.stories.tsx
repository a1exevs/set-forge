import type { Meta } from '@storybook/react';
import { fn } from '@storybook/test';
import { type ReactElement, useEffect, useRef, useState } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import pageClasses from './recap-page.module.scss';
import RecapSummarySlide from './recap-summary-slide';
import storyClasses from './recap-summary-slide.stories.module.scss';
import { RECAP_POSTER_TEXTS, renderRecapPoster } from '../lib/recap-poster';
import type { RecapSummary } from '../lib/recap-summary';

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
    cardRef: { current: null },
    saveLabel: 'Save',
    shareLabel: 'Share',
    saveProgress: 'idle',
    shareProgress: 'idle',
    onSave: fn(),
    onShare: fn(),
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
    docs: {
      description: {
        component:
          'The last slide of the year recap: the rank and the figures on one card, saved or shared as an image; ' +
          'Share only where the device shares files.',
      },
    },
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

/** A device without a share menu for files: Save alone (AC-3 of #174). */
export const NoShareMobile = buildMobileStoryObj<typeof meta>({ args: { shareLabel: null } });

/** Saving: the indicator on Save, Share locked until it ends. */
export const SavingMobile = buildMobileStoryObj<typeof meta>({
  args: { saveProgress: 'shown', shareProgress: 'locked' },
});

type PosterDemoProps = { summary: RecapSummary };

// The card and the image it gives side by side: a change of one without the other shows in the same snapshot
const PosterDemo = ({ summary }: PosterDemoProps): ReactElement => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [poster, setPoster] = useState<string | null>(null);
  useEffect(() => {
    let url: string | null = null;
    if (cardRef.current) {
      void renderRecapPoster(summary, RECAP_POSTER_TEXTS, cardRef.current).then((blob: Blob) => {
        url = URL.createObjectURL(blob);
        setPoster(url);
      });
    }
    return (): void => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [summary]);
  return (
    <div className={`${pageClasses.page} ${storyClasses.pair}`}>
      <div className={pageClasses.frame}>
        <RecapSummarySlide
          eyebrow="Your card"
          summary={summary}
          cardRef={cardRef}
          saveLabel="Save"
          shareLabel="Share"
          saveProgress="idle"
          shareProgress="idle"
          onSave={fn()}
          onShare={fn()}
        />
      </div>
      {poster && <img className={storyClasses.poster} src={poster} alt="The share image of the card" />}
    </div>
  );
};

/** The card beside the 1080 × 1920 image it is saved and shared as. */
export const WithPosterDesktop = buildDesktopStoryObj<typeof meta>({
  render: (args): ReactElement => <PosterDemo summary={args.summary} />,
});

/** The image by day: it follows the theme on screen. */
export const WithPosterLightDesktop = { ...WithPosterDesktop, ...LIGHT };
