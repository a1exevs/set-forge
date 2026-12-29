import type { Meta, StoryObj } from '@storybook/react';
import { withFrame } from 'storybook-dir/showcase';
import { withTranslate } from 'storybook-dir/with-translate';

import ForgingScenePresentation from './forging-scene';

const ForgingScene = withTranslate(ForgingScenePresentation);

const meta = {
  title: 'Entities/ForgingScene',
  component: ForgingScene,
  args: {
    forged: { item: 'helmet', metal: 'gold', stage: 'finished', stamp: 'forged' },
    step: 'done',
    isOver: true,
    itemRef: { current: null },
    stampRef: { current: null },
  },
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'An item under the hammer and its stamp. `useForging` leads it strike by strike; the words stand next to it.',
      },
    },
  },
} satisfies Meta<typeof ForgingScene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The finished item with its stamp. */
export const Finished: Story = {};

/** Before the first strike: the place of the stamp is kept. */
export const Ingot: Story = { args: { step: 'ingot', isOver: false } };
