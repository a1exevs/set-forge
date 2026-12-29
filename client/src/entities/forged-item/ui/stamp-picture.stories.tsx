import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';

import { withFrame } from 'storybook-dir/showcase';
import { withTranslate } from 'storybook-dir/with-translate';

import classes from './forged-item-picture.stories.module.css';
import StampPicturePresentation from './stamp-picture';
import { type Metal, METALS, type StampId, STAMPS } from '../config/forged-items';

const StampPicture = withTranslate(StampPicturePresentation);

const meta = {
  title: 'Entities/StampPicture',
  component: StampPicture,
  args: { stamp: 'forged', metal: 'steel' },
  decorators: [withFrame],
  parameters: {
    docs: { description: { component: 'The mark of the smith on a forged item, in its metal without the pattern.' } },
  },
} satisfies Meta<typeof StampPicture>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every stamp, the metals in turn. */
export const Stamps: Story = {
  render: (): ReactElement => (
    <div className={classes.wideGrid}>
      {STAMPS.map((stamp: StampId, index: number) => (
        <StampPicture key={stamp} stamp={stamp} metal={METALS[index % METALS.length] as Metal} />
      ))}
    </div>
  ),
};
