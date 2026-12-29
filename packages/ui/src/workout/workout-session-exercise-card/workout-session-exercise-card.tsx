import { Check } from 'lucide-react';
import { FC, KeyboardEvent } from 'react';

import classes from './workout-session-exercise-card.module.css';
import Transition from '../../controls/transition/transition';
import { cssVars } from '../../lib/css-vars';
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
  justCompleted: boolean;
  isFinished: boolean;
  isCompleted: boolean;
  progress: number;
  onActivate: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

const WorkoutSessionExerciseCard: FC<Props> = ({
  t,
  language,
  exercise,
  muscleGroupText,
  justCompleted,
  isFinished,
  isCompleted,
  progress,
  onActivate,
  onKeyDown,
}) => {
  const hint = isFinished ? t('workoutSession.card.notFinished') : t('workoutSession.card.hint');

  return (
    <div
      className={`${classes.exerciseCard} ${isCompleted ? classes.completed : ''}`}
      role="button"
      tabIndex={0}
      aria-label={t('workoutSession.card.label', {
        name: exercise.name,
        completed: exercise.completedSets,
        count: exercise.sets,
      })}
      onClick={onActivate}
      onKeyDown={onKeyDown}
    >
      <div className={classes.exerciseHeader}>
        <div className={classes.exerciseInfo}>
          <span className={classes.exerciseName}>{exercise.name}</span>
          <span className={classes.muscleBadge}>{muscleGroupText}</span>
        </div>
        <Transition
          show={justCompleted}
          enter={classes.checkEnter}
          enterFrom={classes.checkEnterFrom}
          enterTo={classes.checkEnterTo}
          leave={classes.checkLeave}
          leaveFrom={classes.checkLeaveFrom}
          leaveTo={classes.checkLeaveTo}
        >
          <span className={classes.checkmark}>✓</span>
        </Transition>
      </div>

      <div className={classes.exerciseDetails}>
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

      <div className={classes.progressBarContainer} aria-hidden="true">
        <div
          className={`${classes.progressBar} ${isCompleted ? classes.progressCompleted : ''}`}
          style={cssVars({ '--progress': `${progress}%` })}
        />
      </div>

      {/* A line in every state: the cards below would jump if it came and went */}
      <p className={`${classes.status} ${isCompleted ? classes.statusCompleted : ''}`}>
        {isCompleted ? (
          <>
            <Check size={14} aria-hidden />
            {t('workoutSession.card.completed')}
          </>
        ) : (
          hint
        )}
      </p>
    </div>
  );
};

export default WorkoutSessionExerciseCard;
