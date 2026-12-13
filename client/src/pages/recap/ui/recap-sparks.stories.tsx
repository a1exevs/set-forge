import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import pageClasses from './recap-page.module.scss';
import RecapSparks from './recap-sparks-logic-layer';

const meta = {
  title: 'Pages/RecapSparks',
  component: RecapSparks,
  render: (): ReactElement => (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        <RecapSparks />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    // The sparks are random and move: no snapshot can hold them still
    chromatic: { disableSnapshot: true },
    docs: {
      description: {
        component:
          'Sparks rise from the forge and cool on the way up behind the recap slides; one still frame under reduced ' +
          'motion.',
      },
    },
  },
} satisfies Meta<typeof RecapSparks>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** Embers into frost by night. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** Dark embers by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), ...LIGHT };
