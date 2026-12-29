import { Check } from 'lucide-react';
import { FC, KeyboardEvent, MouseEvent, PointerEvent } from 'react';

import classes from './workout-session-exercise-card.module.css';
import HeatBar from '../../controls/heat-bar/heat-bar';
import { formatNumber } from '../../lib/format';
import type { Language } from '../../lib/languages';
import type { Translate } from '../../lib/translate';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

type Props = {
  t: Translate;
  language: Language;
  exercise: WorkoutSessionExercise;
  /** The muscle group in the chosen language. */
  muscleGroupText: string;
  isFinished: boolean;
  isInTurn: boolean;
  isCompleted: boolean;
  progress: number;
  /** Ties the weight, the reps and the hint to the name of the button. */
  detailsId: string;
  onPointerDown: (event: PointerEvent) => void;
  onClick: (event: MouseEvent) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

const WorkoutSessionExerciseCard: FC<Props> = ({
  t,
  language,
  exercise,
  muscleGroupText,
  isFinished,
  isInTurn,
  isCompleted,
  progress,
  detailsId,
  onPointerDown,
  onClick,
  onKeyDown,
}) => {
  const isClosed = isCompleted || isFinished;
  const state = isClosed ? classes.closed : exercise.completedSets > 0 ? classes.inWork : '';
  const status = isCompleted
    ? t('workoutSession.card.completed')
    : isFinished
      ? t('workoutSession.card.notFinished')
      : t('workoutSession.card.hint');
  const statusLook = isCompleted ? classes.statusCompleted : isClosed || isInTurn ? '' : classes.statusUnseen;

  return (
    <div
      className={`${classes.exerciseCard} ${state}`}
      role="button"
      tabIndex={0}
      aria-label={t('workoutSession.card.label', {
        name: exercise.name,
        completed: exercise.completedSets,
        count: exercise.sets,
      })}
      aria-describedby={`${detailsId} ${detailsId}-status`}
      aria-disabled={isClosed || undefined}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <div className={classes.exerciseHeader}>
        <div className={classes.exerciseInfo}>
          <span className={classes.exerciseName}>{exercise.name}</span>
          <span className={classes.muscleBadge}>{muscleGroupText}</span>
        </div>
        <span className={`${classes.checkmark} ${isCompleted ? classes.shown : ''}`} aria-hidden="true">
          <Check size={24} strokeWidth={3} />
        </span>
      </div>

      <div id={detailsId} className={classes.exerciseDetails}>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.weight')}</span>
          <span className={classes.detailValue}>
            {t('exercise.weightValue', { weight: formatNumber(exercise.weight, language) })}
          </span>
        </div>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.reps')}</span>
          <span className={classes.detailValue}>{exercise.reps}</span>
        </div>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.sets')}</span>
          <span className={classes.detailValue}>
            {exercise.completedSets} / {exercise.sets}
          </span>
        </div>
      </div>

      <HeatBar progress={progress} isOver={isFinished} />

      {/* A line in every state: the cards below would jump if it came and went */}
      <p id={`${detailsId}-status`} className={`${classes.status} ${statusLook}`}>
        {status}
      </p>
    </div>
  );
};

export default WorkoutSessionExerciseCard;
