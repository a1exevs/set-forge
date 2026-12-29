import type { Meta, StoryObj } from '@storybook/react';

import { withFrame } from 'storybook-dir/showcase';

import MetalPiece from './metal-piece-logic-layer';

const meta = {
  title: 'Entities/MetalPiece',
  component: MetalPiece,
  args: { metal: 'damask', viewBox: '0 0 160 60', children: <rect width="160" height="60" rx="8" /> },
  decorators: [withFrame],
  parameters: { docs: { description: { component: 'Any drawing made of a metal: the ground of items and stamps.' } } },
} satisfies Meta<typeof MetalPiece>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Damask with its pattern. */
export const Pattern: Story = {};

/** The same metal smooth, as under the words of a stamp. */
export const Smooth: Story = { args: { isSmooth: true } };
