import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';
import { Stack, withFrame } from 'storybook-dir/showcase';

import HeatBar from './heat-bar';

const meta = {
  title: 'Shared/HeatBar',
  component: HeatBar,
  args: { progress: 50 },
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'Progress as metal in the fire: the further, the longer and the hotter; at 100% it cools down to steel. ' +
          'Hidden from assistive technology — the text next to it says the same.',
      },
    },
  },
} satisfies Meta<typeof HeatBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Half-way. */
export const Default: Story = {};

const renderHeats = (): ReactElement => (
  <Stack>
    <HeatBar progress={0} />
    <HeatBar progress={20} />
    <HeatBar progress={33} />
    <HeatBar progress={67} />
    <HeatBar progress={90} />
    <HeatBar progress={100} />
  </Stack>
);

/** From cold metal through every heat to cooled steel. */
export const Heats: Story = { render: renderHeats };

/** The same under the light theme. */
export const HeatsLight: Story = { render: renderHeats, globals: { theme: 'light' } };

/** `sm` for a whole workout in a header, `md` in a card. */
export const Size: Story = {
  render: (): ReactElement => (
    <Stack>
      <HeatBar size="sm" progress={50} />
      <HeatBar size="md" progress={50} />
    </Stack>
  ),
};
