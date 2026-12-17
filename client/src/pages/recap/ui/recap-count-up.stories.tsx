import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import RecapCountUp from './recap-count-up-logic-layer';
import pageClasses from './recap-page.module.scss';
import slideClasses from './recap-slide.module.scss';

const meta = {
  title: 'Pages/RecapCountUp',
  component: RecapCountUp,
  args: {
    value: 412.3,
    format: (value: number): string => `${Math.round(value)} t`,
    className: slideClasses.big,
  },
  render: (args): ReactElement => (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        <div className={slideClasses.slide}>
          <RecapCountUp {...args} />
        </div>
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    // A snapshot taken mid-count would differ every run: the visual check sees the final number
    visual: { prefersReducedMotion: 'reduce' },
    docs: {
      description: {
        component:
          'A big number of the year recap counting up from zero when its slide opens; a screen reader reads only ' +
          'the final value, and reduced motion shows it at once.',
      },
    },
  },
} satisfies Meta<typeof RecapCountUp>;

export default meta;

/** The tonnage of a full year settling on its value. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();
