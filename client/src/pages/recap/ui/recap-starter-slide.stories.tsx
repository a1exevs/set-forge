import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import pageClasses from './recap-page.module.scss';
import RecapStarterSlide from './recap-starter-slide';

const meta = {
  title: 'Pages/RecapStarterSlide',
  component: RecapStarterSlide,
  args: {
    eyebrow: 'Warm-up',
    title: 'You lit the forge',
    workouts: '2',
    workoutsWord: 'workouts',
    encouragement: "The first sparks are flying. Keep the fire going and next year's recap will be full",
  },
  render: (args): ReactElement => (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        <RecapStarterSlide {...args} />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'The one slide of a short year after the cover: the workouts and a push.' } },
  },
} satisfies Meta<typeof RecapStarterSlide>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** The forge by night. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** The forge by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), ...LIGHT };
