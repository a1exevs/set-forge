import type { Decorator, Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';

import { withFrame } from 'storybook-dir/showcase';

import ForgeAnvil from './forge-anvil';
import classes from './forge-anvil.stories.module.css';

// The anvil takes the width of its parent: the story gives it the box a caller would
const withBox: Decorator = (Story): ReactElement => (
  <div className={classes.anvil}>
    <Story />
  </div>
);

const meta = {
  title: 'Shared/ForgeAnvil',
  component: ForgeAnvil,
  decorators: [withBox, withFrame],
  parameters: {
    docs: { description: { component: 'An anvil strung with lights in the forge palette; as wide as its parent.' } },
  },
} satisfies Meta<typeof ForgeAnvil>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The forge by night. */
export const Default: Story = {};

/** The forge by day. */
export const Light: Story = { globals: { theme: 'light' } };
