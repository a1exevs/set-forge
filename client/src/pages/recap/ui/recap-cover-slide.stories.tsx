import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import RecapCoverSlide from './recap-cover-slide';
import pageClasses from './recap-page.module.scss';

const meta = {
  title: 'Pages/RecapCoverSlide',
  component: RecapCoverSlide,
  args: {
    year: 2026,
    title: 'Your year at the forge',
    subtitle: "Let's see what you forged this year",
    hint: 'Tap to continue',
  },
  render: (args): ReactElement => (
    <div className={pageClasses.page}>
      <div className={pageClasses.frame}>
        <RecapCoverSlide {...args} />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'The opening slide of the year recap: the year over an anvil.' } },
  },
} satisfies Meta<typeof RecapCoverSlide>;

export default meta;

const LIGHT = { globals: { theme: 'light' } };

/** The forge by night. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** The forge by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), ...LIGHT };
