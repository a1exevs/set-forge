import type { Meta, StoryObj } from '@storybook/react';
import { withFrame } from 'storybook-dir/showcase';
import { withLocalization } from 'storybook-dir/with-translate';

import WorkoutRecord from './workout-record';

const LocalizedWorkoutRecord = withLocalization(WorkoutRecord);

const meta = {
  title: 'Entities/WorkoutRecord',
  component: LocalizedWorkoutRecord,
  decorators: [withFrame],
  args: {
    title: 'Push Day',
    dateText: 'Jun 3',
    summaryText: '1/2 exercises · 48 min',
    exercises: [
      {
        id: 'sx-1',
        sourceExerciseId: 'ex-1',
        name: 'Bench Press',
        muscleGroup: 'chest',
        weight: 62.5,
        reps: 10,
        sets: 3,
        completedSets: 3,
      },
      {
        id: 'sx-2',
        sourceExerciseId: 'ex-2',
        name: 'Overhead Press',
        muscleGroup: 'shoulders',
        weight: 40,
        reps: 8,
        sets: 3,
        completedSets: 1,
      },
    ],
    isOpen: false,
    onToggle: (): void => undefined,
  },
} satisfies Meta<typeof LocalizedWorkoutRecord>;

export default meta;

/** A row of the history: the name, the day and what was done. */
export const Closed: StoryObj<typeof meta> = {};

/** Opened: a finished exercise shows its sets in the success color, an unfinished one stays muted. */
export const Open: StoryObj<typeof meta> = { args: { isOpen: true } };
