import type { Meta, StoryObj } from '@storybook/react';

import { withFrame } from 'storybook-dir/showcase';

import ColdAnvil from './cold-anvil';

const meta = {
  title: 'Shared/ColdAnvil',
  component: ColdAnvil,
  decorators: [withFrame],
  parameters: { docs: { description: { component: 'The anvil over the words of an empty screen.' } } },
} satisfies Meta<typeof ColdAnvil>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cold metal on the night background. */
export const Default: Story = {};

/** The same by day. */
export const Light: Story = { globals: { theme: 'light' } };
