import type { Meta, StoryObj } from '@storybook/react';

import { withFrame } from 'storybook-dir/showcase';

import ForgeAnvil from './forge-anvil';
import classes from './forge-anvil.stories.module.scss';

const meta = {
  title: 'Shared/ForgeAnvil',
  component: ForgeAnvil,
  args: { className: classes.anvil },
  decorators: [withFrame],
  parameters: {
    docs: { description: { component: 'An anvil strung with lights in the forge palette; sized by its caller.' } },
  },
} satisfies Meta<typeof ForgeAnvil>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The forge by night. */
export const Default: Story = {};

/** The forge by day. */
export const Light: Story = { globals: { theme: 'light' } };
