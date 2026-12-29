import type { Meta } from '@storybook/react';
import type { JSX } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';

import TermsPage from './terms-page';

const renderTermsPage = (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: ['/terms'],
    component: (): JSX.Element => <TermsPage />,
  });

const meta = {
  title: 'Pages/TermsPage',
  component: TermsPage,
} satisfies Meta<typeof TermsPage>;

export default meta;

export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderTermsPage });
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderTermsPage });
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderTermsPage });
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderTermsPage });
