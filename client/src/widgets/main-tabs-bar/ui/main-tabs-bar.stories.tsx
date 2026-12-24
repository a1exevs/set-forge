import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';

import { renderWithRouter } from 'storybook-dir/render-with-router';

import MainTabsBar from './main-tabs-bar-logic-layer';

const MAIN_TAB_PATHS = ['/lists', '/history', '/profile'];

const renderMainTabsBar = (initialEntry: string): ReactElement =>
  renderWithRouter({
    initialEntry,
    paths: MAIN_TAB_PATHS,
    component: (): ReactElement => <MainTabsBar />,
  });

const meta = {
  title: 'Widgets/MainTabsBar',
  component: MainTabsBar,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MainTabsBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The bar reads the active tab from the router: home. */
export const HomeActive: Story = {
  render: (): ReactElement => renderMainTabsBar('/lists'),
};

/** The router is on `/history`: the history tab is active. */
export const HistoryActive: Story = {
  render: (): ReactElement => renderMainTabsBar('/history'),
};

/** The router is on `/profile`: the profile tab is active. */
export const ProfileActive: Story = {
  render: (): ReactElement => renderMainTabsBar('/profile'),
};
