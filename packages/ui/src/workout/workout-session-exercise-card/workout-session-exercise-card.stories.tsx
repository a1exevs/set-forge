import type { Meta } from '@storybook/react';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { withLocalization } from 'storybook-dir/with-translate';

import WorkoutSessionExerciseCard from './workout-session-exercise-card-logic-layer';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

const IN_PROGRESS_EXERCISE: WorkoutSessionExercise = {
  id: 'sx-1',
  sourceExerciseId: 'ex-1',
  name: 'Bench Press',
  muscleGroup: 'chest',
  weight: 60,
  reps: 10,
  sets: 3,
  completedSets: 1,
};

const COMPLETED_EXERCISE: WorkoutSessionExercise = {
  ...IN_PROGRESS_EXERCISE,
  completedSets: 3,
};

const LocalizedWorkoutSessionExerciseCard = withLocalization(WorkoutSessionExerciseCard);

const meta = {
  title: 'Entities/WorkoutSessionExerciseCard',
  component: LocalizedWorkoutSessionExerciseCard,
  args: {
    exercise: IN_PROGRESS_EXERCISE,
    justCompleted: false,
    isFinished: false,
    onTap: (): void => undefined,
  },
} satisfies Meta<typeof LocalizedWorkoutSessionExerciseCard>;

export default meta;

export const InProgressDesktop4k = buildDesktop4KStoryObj<typeof meta>();
export const InProgressDesktop = buildDesktopStoryObj<typeof meta>();
export const InProgressTablet = buildTabletStoryObj<typeof meta>();
export const InProgressMobile = buildMobileStoryObj<typeof meta>();

export const CompletedDesktop4k = buildDesktop4KStoryObj<typeof meta>({
  args: { exercise: COMPLETED_EXERCISE },
});

export const CompletedDesktop = buildDesktopStoryObj<typeof meta>({
  args: { exercise: COMPLETED_EXERCISE },
});

export const CompletedTablet = buildTabletStoryObj<typeof meta>({
  args: { exercise: COMPLETED_EXERCISE },
});

export const CompletedMobile = buildMobileStoryObj<typeof meta>({
  args: { exercise: COMPLETED_EXERCISE },
});

/** The workout ended before the exercise did. */
export const NotFinishedMobile = buildMobileStoryObj<typeof meta>({
  args: { isFinished: true },
});

/** The moment a set closes the exercise: the check mark is on the card. */
export const JustCompletedMobile = buildMobileStoryObj<typeof meta>({
  args: { exercise: COMPLETED_EXERCISE, justCompleted: true },
  parameters: { visual: { prefersReducedMotion: 'reduce' } },
});
