import type { Meta, StoryObj } from '@storybook/react';

import { withFrame } from 'storybook-dir/showcase';

import Snowfall from './snowfall-logic-layer';

const meta = {
  title: 'Shared/Snowfall',
  component: Snowfall,
  args: { count: 40 },
  decorators: [withFrame],
  parameters: {
    layout: 'fullscreen',
    // The flakes are random and move: no snapshot can hold them still
    chromatic: { disableSnapshot: true },
    docs: {
      description: {
        component:
          'Snow behind the page: a fixed layer under the content that takes no presses, white by night and grey-blue ' +
          'by day; nothing under reduced motion.',
      },
    },
  },
} satisfies Meta<typeof Snowfall>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Snow by night. */
export const Default: Story = {};

/** Snow by day. */
export const Light: Story = { globals: { theme: 'light' } };

/** A light snowfall. */
export const Sparse: Story = { args: { count: 12 } };
