import type { Meta } from '@storybook/react';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { withLocalization } from 'storybook-dir/with-translate';

import WorkoutExerciseCard from './workout-exercise-card';

const LocalizedWorkoutExerciseCard = withLocalization(WorkoutExerciseCard);

const meta = {
  title: 'Entities/WorkoutExerciseCard',
  component: LocalizedWorkoutExerciseCard,
  args: {
    exercise: {
      id: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
    },
  },
} satisfies Meta<typeof LocalizedWorkoutExerciseCard>;

export default meta;

export const DefaultDesktop4k = buildDesktop4KStoryObj<typeof meta>();
export const DefaultDesktop = buildDesktopStoryObj<typeof meta>();
export const DefaultTablet = buildTabletStoryObj<typeof meta>();
export const DefaultMobile = buildMobileStoryObj<typeof meta>();
