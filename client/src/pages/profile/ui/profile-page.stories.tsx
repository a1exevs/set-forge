import type { Meta } from '@storybook/react';
import { fn } from '@storybook/test';
import type { JSX } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';

import ProfilePageLogicLayer from './profile-page-logic-layer';

const renderProfilePage =
  (recapYear: number | null = null) =>
  (): ReturnType<typeof renderWithPageRouter> =>
    renderWithPageRouter({
      initialEntries: ['/profile'],
      component: (): JSX.Element => (
        <ProfilePageLogicLayer
          email="jane@example.com"
          avatarLetter="J"
          onLogout={fn(() => Promise.resolve())}
          onDeleteAccount={fn(() => Promise.resolve())}
          onLeave={fn()}
          recapYear={recapYear}
          recapAvailable={recapYear !== null}
        />
      ),
    });

const meta = {
  title: 'Pages/ProfilePage',
  component: ProfilePageLogicLayer,
} satisfies Meta<typeof ProfilePageLogicLayer>;

export default meta;

export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderProfilePage() });
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderProfilePage() });
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderProfilePage() });
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderProfilePage() });

/** In the recap window with a year to sum up: the recap row at the top. */
export const RecapRowMobile = buildMobileStoryObj<typeof meta>({ render: renderProfilePage(2026) });

/** The row by day. */
export const RecapRowLightMobile = {
  ...buildMobileStoryObj<typeof meta>({ render: renderProfilePage(2026) }),
  globals: { theme: 'light' },
};
