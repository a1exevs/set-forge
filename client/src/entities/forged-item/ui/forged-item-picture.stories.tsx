import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';

import { withFrame } from 'storybook-dir/showcase';

import ForgedItemPicture from './forged-item-picture';
import classes from './forged-item-picture.stories.module.css';
import { type ForgedItemId, ITEM_IDS, type Metal, METALS } from '../config/forged-items';

const meta = {
  title: 'Entities/ForgedItemPicture',
  component: ForgedItemPicture,
  args: { item: 'sword', metal: 'steel' },
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'What a finished workout has forged: one of 20 items in one of 8 metals, in the width of its parent, on a ' +
          'dark ground. `phase` leads it from an ingot through the strikes to the cold metal.',
      },
    },
  },
} satisfies Meta<typeof ForgedItemPicture>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every item, the metals in turn. */
export const Items: Story = {
  render: (): ReactElement => (
    <div className={classes.grid}>
      {ITEM_IDS.map((item: ForgedItemId, index: number) => (
        <ForgedItemPicture key={item} item={item} metal={METALS[index % METALS.length] as Metal} />
      ))}
    </div>
  ),
};

/** One item in every metal: damask and meteoric iron have a pattern. */
export const Metals: Story = {
  render: (): ReactElement => (
    <div className={classes.grid}>
      {METALS.map((metal: Metal) => (
        <ForgedItemPicture key={metal} item="shield" metal={metal} />
      ))}
    </div>
  ),
};

/** Work left halfway: the shape without its details, the metals in turn. */
export const Unfinished: Story = {
  render: (): ReactElement => (
    <div className={classes.grid}>
      <ForgedItemPicture item="sword" metal="bronze" stage="ingot" />
      {ITEM_IDS.map((item: ForgedItemId, index: number) => (
        <ForgedItemPicture key={item} item={item} metal={METALS[index % METALS.length] as Metal} stage="unfinished" />
      ))}
    </div>
  ),
};

/** From the ingot to the last strike. */
export const Forging: Story = {
  render: (): ReactElement => (
    <div className={classes.grid}>
      <ForgedItemPicture item="sword" metal="steel" phase="ingot" />
      <ForgedItemPicture item="sword" metal="steel" phase="rough" />
      <ForgedItemPicture item="sword" metal="steel" phase="closer" />
      <ForgedItemPicture item="sword" metal="steel" />
    </div>
  ),
};
