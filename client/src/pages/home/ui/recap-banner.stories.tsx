import type { Meta } from '@storybook/react';
import { fn } from '@storybook/test';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';

import RecapBanner from './recap-banner';

const meta = {
  title: 'Pages/RecapBanner',
  component: RecapBanner,
  args: {
    eyebrow: 'Year recap',
    title: 'Your 2026 recap is ready',
    openLabel: 'Open',
    openName: 'Open the 2026 recap',
    closeLabel: 'Hide the recap banner',
    animate: false,
    onClose: fn(),
  },
  render: (args): ReturnType<typeof renderWithPageRouter> =>
    renderWithPageRouter({ initialEntries: ['/lists'], component: (): ReactElement => <RecapBanner {...args} /> }),
  parameters: {
    docs: {
      description: {
        component:
          'The year recap is ready: a forge card above the lists of Home. Open goes to the recap, the cross hides it ' +
          'on this device until the next window; it unfolds when it comes after the lists.',
      },
    },
  },
} satisfies Meta<typeof RecapBanner>;

export default meta;

/** The forge by night. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>();
export const Desktop = buildDesktopStoryObj<typeof meta>();
export const Tablet = buildTabletStoryObj<typeof meta>();
export const Mobile = buildMobileStoryObj<typeof meta>();

/** The forge by day. */
export const LightMobile = { ...buildMobileStoryObj<typeof meta>(), globals: { theme: 'light' } };
