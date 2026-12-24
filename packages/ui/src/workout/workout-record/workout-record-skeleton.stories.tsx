import type { Meta, StoryObj } from '@storybook/react';
import { withFrame } from 'storybook-dir/showcase';

import WorkoutRecordSkeleton from './workout-record-skeleton';

const meta = {
  title: 'Entities/WorkoutRecordSkeleton',
  component: WorkoutRecordSkeleton,
  decorators: [withFrame],
} satisfies Meta<typeof WorkoutRecordSkeleton>;

export default meta;

/** The bones stand where a closed record has its text. */
export const Default: StoryObj<typeof meta> = {};
