import { FC, KeyboardEvent, MouseEvent, PointerEvent, useId, useRef } from 'react';

import WorkoutSessionExerciseCard from './workout-session-exercise-card';
import { isDoubleTap } from '../../lib/double-tap';
import type { Language } from '../../lib/languages';
import type { Translate } from '../../lib/translate';
import { isVirtualClick, isVirtualPointer } from '../../lib/virtual-click';
import { getExerciseProgress, isExerciseComplete } from '../exercise-progress';
import { muscleGroupLabel } from '../muscle-group';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

type Props = {
  t: Translate;
  language: Language;
  exercise: WorkoutSessionExercise;
  isFinished: boolean;
  /** Whether the next set most likely goes here: only this card is marked as the current one and draws the hint. */
  isInTurn?: boolean;
  onLogSet: (exerciseId: string) => void;
};

const WorkoutSessionExerciseCardLogicLayer: FC<Props> = ({
  t,
  language,
  exercise,
  isFinished,
  isInTurn = true,
  onLogSet,
}) => {
  const progress = getExerciseProgress(exercise);
  const isCompleted = isExerciseComplete(exercise);

  const detailsId = useId();
  const lastTapRef = useRef<number | undefined>(undefined);
  const isPressVirtualRef = useRef(false);

  const handlePointerDown = (event: PointerEvent): void => {
    isPressVirtualRef.current = isVirtualPointer(event.nativeEvent);
  };

  const handleClick = (event: MouseEvent): void => {
    // Assistive technology cannot make two clicks in time: one is enough
    const isVirtual = isPressVirtualRef.current || isVirtualClick(event.nativeEvent);
    isPressVirtualRef.current = false;
    if (isVirtual) {
      onLogSet(exercise.id);
      return;
    }
    const now = Date.now();
    if (isDoubleTap(lastTapRef.current, now)) {
      lastTapRef.current = undefined;
      onLogSet(exercise.id);
    } else {
      lastTapRef.current = now;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      // A held key repeats itself, and a logged set cannot be taken back
      if (!event.repeat) {
        onLogSet(exercise.id);
      }
    }
  };

  return (
    <WorkoutSessionExerciseCard
      t={t}
      language={language}
      exercise={exercise}
      muscleGroupText={muscleGroupLabel(exercise.muscleGroup, t)}
      isFinished={isFinished}
      isInTurn={isInTurn}
      isCompleted={isCompleted}
      progress={progress}
      detailsId={detailsId}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    />
  );
};

export default WorkoutSessionExerciseCardLogicLayer;
