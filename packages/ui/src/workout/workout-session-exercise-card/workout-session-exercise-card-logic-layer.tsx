import { FC, KeyboardEvent } from 'react';

import WorkoutSessionExerciseCard from './workout-session-exercise-card';
import type { Language } from '../../lib/languages';
import type { Translate } from '../../lib/translate';
import { getExerciseProgress, isExerciseComplete } from '../exercise-progress';
import { muscleGroupLabel } from '../muscle-group';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

type Props = {
  t: Translate;
  language: Language;
  exercise: WorkoutSessionExercise;
  justCompleted: boolean;
  isFinished: boolean;
  onTap: (exerciseId: string) => void;
};

const WorkoutSessionExerciseCardLogicLayer: FC<Props> = ({
  t,
  language,
  exercise,
  justCompleted,
  isFinished,
  onTap,
}) => {
  const progress = getExerciseProgress(exercise);
  const isCompleted = isExerciseComplete(exercise);

  const handleActivate = (): void => {
    onTap(exercise.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleActivate();
    }
  };

  return (
    <WorkoutSessionExerciseCard
      t={t}
      language={language}
      exercise={exercise}
      muscleGroupText={muscleGroupLabel(exercise.muscleGroup, t)}
      justCompleted={justCompleted}
      isFinished={isFinished}
      isCompleted={isCompleted}
      progress={progress}
      onActivate={handleActivate}
      onKeyDown={handleKeyDown}
    />
  );
};

export default WorkoutSessionExerciseCardLogicLayer;
