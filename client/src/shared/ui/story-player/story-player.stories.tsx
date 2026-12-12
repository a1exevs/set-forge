import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from '@storybook/test';
import type { ReactElement } from 'react';

import { withFrame } from 'storybook-dir/showcase';

import StoryPlayer from './story-player-logic-layer';
import classes from './story-player.stories.module.scss';
import Button from '../button/button';

const SLIDES = ['One', 'Two', 'Three', 'Four'];

const meta = {
  title: 'Shared/StoryPlayer',
  component: StoryPlayer,
  args: {
    label: 'Year recap',
    closeLabel: 'Close',
    previousLabel: 'Previous slide',
    nextLabel: 'Next slide',
    positionLabel: (current: number, total: number): string => `Slide ${current} of ${total}`,
    onClose: fn(),
    children: null,
  },
  decorators: [withFrame],
  render: (args): ReactElement => (
    <div className={classes.phone}>
      <StoryPlayer {...args}>
        {SLIDES.map((slide: string) => (
          <div key={slide} className={classes.slide}>
            {slide}
          </div>
        ))}
      </StoryPlayer>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Full-screen slides paged by the user: a tap on the right goes forward, on the left back, the arrow keys ' +
          'page and Escape closes; ‹ › show on screens with a mouse. Every child is one slide; the texts come from ' +
          'the caller.',
      },
    },
  },
} satisfies Meta<typeof StoryPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first slide: one bar filled, no way back. */
export const Default: Story = {};

/** The last slide: every bar filled, forward does nothing. */
export const LastSlide: Story = {
  play: async ({ canvasElement }): Promise<void> => {
    const next = within(canvasElement).getByRole('button', { name: 'Next slide' });
    for (let page = 1; page < SLIDES.length; page += 1) {
      await userEvent.click(next);
    }
  },
};

const onControlPress = fn();

/** A slide with its own button: the button presses, the tap zones under the slide stay for its empty space. */
export const WithControl: Story = {
  render: (args): ReactElement => (
    <div className={classes.phone}>
      <StoryPlayer {...args}>
        <div className={classes.slide}>
          One
          <Button onClick={onControlPress}>Save</Button>
        </div>
        <div className={classes.slide}>Two</div>
      </StoryPlayer>
    </div>
  ),
  play: async ({ canvasElement }): Promise<void> => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(onControlPress).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole('group', { name: 'Slide 1 of 2' })).toBeInTheDocument();
  },
};
