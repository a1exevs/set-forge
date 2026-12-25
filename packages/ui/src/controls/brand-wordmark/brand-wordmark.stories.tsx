import type { Meta, StoryObj } from '@storybook/react';
import type { FC, PropsWithChildren } from 'react';
import { withFrame } from 'storybook-dir/showcase';

import BrandWordmark from './brand-wordmark';

/** Stands for the link of the router. */
const Anchor: FC<PropsWithChildren<{ to: string }>> = ({ to, ...props }) => <a href={to} {...props} />;

const meta = {
  title: 'Shared/BrandWordmark',
  component: BrandWordmark,
  args: { title: 'Set Forge' },
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'The app icon with a title next to it. `leadingTitle` puts a word before the icon; `titleAs` makes the ' +
          'title the page heading.',
      },
    },
  },
} satisfies Meta<typeof BrandWordmark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Icon and the app name. */
export const Default: Story = {};

/** The app name leads, the title is the `h1`. */
export const WithLeadingTitle: Story = {
  args: { leadingTitle: 'Set Forge', title: 'Workout lists', titleAs: 'h1' },
};

/** The icon leads to the main screen, the title stays a text. */
export const WithHomeLink: Story = {
  args: { title: 'History', home: { as: Anchor, to: '/lists', label: 'Back to Home' } },
};

/** No title: the icon alone, for tight headers. */
export const IconOnly: Story = {
  args: { title: undefined },
};
