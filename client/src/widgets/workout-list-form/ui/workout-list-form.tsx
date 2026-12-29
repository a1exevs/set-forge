import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { ChangeEvent, FC, FormEvent, ReactNode } from 'react';

import { type MuscleGroup, muscleGroups } from '@entities/workout-exercise';
import { HOME_PATH } from '@shared/config';
import type { Progress, Translate } from '@shared/lib';
import {
  Button,
  IconButton,
  NotFoundMessage,
  NumericField,
  Select,
  type SelectOption,
  type SortableHandle,
  SortableList,
} from '@shared/ui';

import classes from './workout-list-form.module.css';
import type { ExerciseFormData } from '../model/exercise-form-data';
import { exerciseFieldPath } from '../model/form-fields';
import { moveButtonId, type MoveDirection } from '../model/move-button-id';

type Props = {
  t: Translate;
  /** No list to edit: the not-found message instead of the form. */
  notFound: boolean;
  title: string;
  submitButtonText: string;
  /** The muscle groups in the chosen language, their values the stored keys. */
  muscleGroupOptions: SelectOption[];
  /** The save in flight: the fields and Cancel wait for its answer. */
  submitProgress: Progress;
  name: string;
  description: string;
  exercises: ExerciseFormData[];
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onAddExercise: () => void;
  onRemoveExercise: (tempId: string) => void;
  onUpdateExercise: (
    tempId: string,
    field: keyof ExerciseFormData,
    value: ExerciseFormData[keyof ExerciseFormData],
  ) => void;
  /** A drop of the exercise at `from` onto the place of the one at `to`. */
  onMoveExercise: (from: number, to: number) => void;
  /** A move by one place; at the edge of the list it does nothing. */
  onStepExercise: (tempId: string, direction: MoveDirection) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  submitAttempted: boolean;
  getExerciseNumericFieldError: (
    exercise: Pick<ExerciseFormData, 'weight' | 'reps' | 'sets'>,
    field: 'weight' | 'reps' | 'sets',
  ) => string | undefined;
  /** The server's error of a field by its request path (`name`, `exerciseFieldPath(0, 'sets')`). */
  getServerFieldError: (path: string) => string | undefined;
};

const WorkoutListForm: FC<Props> = ({
  t,
  notFound,
  title,
  submitButtonText,
  muscleGroupOptions,
  submitProgress,
  name,
  description,
  exercises,
  onNameChange,
  onDescriptionChange,
  onAddExercise,
  onRemoveExercise,
  onUpdateExercise,
  onMoveExercise,
  onStepExercise,
  onSubmit,
  onCancel,
  submitAttempted,
  getExerciseNumericFieldError,
  getServerFieldError,
}) => {
  const reorderable = exercises.length > 1;

  if (notFound) {
    return (
      <div className={classes.root}>
        <div className={classes.container}>
          <NotFoundMessage
            title={t('workoutList.notFound')}
            backToLabel={t('common.backToHome')}
            backToLink={HOME_PATH}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={classes.root}>
      <div className={classes.container}>
        <header className={classes.header}>
          <h1>{title}</h1>
        </header>

        <main className={classes.main}>
          <form className={classes.form} onSubmit={onSubmit}>
            <fieldset className={classes.fields} disabled={submitProgress !== 'idle'}>
              <div className={classes.section}>
                <div>
                  <label htmlFor="name" className={classes.label}>
                    {t('workoutListForm.name')}
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e: ChangeEvent<HTMLInputElement>): void => onNameChange(e.target.value)}
                    className={classes.input}
                    placeholder={t('workoutListForm.namePlaceholder')}
                    required
                  />
                  {getServerFieldError('name') && <p className={classes.fieldError}>{getServerFieldError('name')}</p>}
                </div>

                <div>
                  <label htmlFor="description" className={classes.label}>
                    {t('workoutListForm.description')}
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>): void => onDescriptionChange(e.target.value)}
                    className={classes.textarea}
                    placeholder={t('workoutListForm.descriptionPlaceholder')}
                    rows={2}
                  />
                  {getServerFieldError('description') && (
                    <p className={classes.fieldError}>{getServerFieldError('description')}</p>
                  )}
                </div>
              </div>

              <div className={`${classes.section} ${classes.sectionWithoutGap}`}>
                <div className={classes.sectionHeader}>
                  <h2>{t('workoutListForm.exercises')}</h2>
                  <Button type="button" onClick={onAddExercise} size="sm">
                    {t('workoutListForm.addExercise')}
                  </Button>
                </div>

                {exercises.length === 0 ? (
                  <p className={classes.emptyExercises}>{t('workoutListForm.noExercises')}</p>
                ) : (
                  <div className={classes.exerciseList}>
                    <SortableList
                      itemIds={exercises.map((exercise: ExerciseFormData) => exercise.tempId)}
                      onMove={onMoveExercise}
                      disabled={!reorderable || submitProgress !== 'idle'}
                      renderItem={(_id: string, index: number, handle: SortableHandle): ReactNode => {
                        const exercise = exercises[index];
                        if (!exercise) {
                          return null;
                        }
                        return (
                          <div className={classes.exerciseCard}>
                            <div className={classes.exerciseHeader}>
                              <div className={classes.exerciseHeaderStart}>
                                {reorderable && (
                                  <button
                                    type="button"
                                    ref={handle.ref}
                                    className={classes.dragHandle}
                                    tabIndex={-1}
                                    aria-label={t('workoutListForm.dragExercise')}
                                    {...handle.listeners}
                                  >
                                    <GripVertical aria-hidden />
                                  </button>
                                )}
                                <span className={classes.exerciseNumber}>{index + 1}</span>
                              </div>
                              <div className={classes.exerciseActions}>
                                {reorderable && (
                                  <>
                                    <IconButton
                                      id={moveButtonId(exercise.tempId, 'up')}
                                      aria-label={t('workoutListForm.moveExerciseUp')}
                                      aria-disabled={index === 0}
                                      onClick={(): void => onStepExercise(exercise.tempId, 'up')}
                                    >
                                      <ChevronUp aria-hidden />
                                    </IconButton>
                                    <IconButton
                                      id={moveButtonId(exercise.tempId, 'down')}
                                      aria-label={t('workoutListForm.moveExerciseDown')}
                                      aria-disabled={index === exercises.length - 1}
                                      onClick={(): void => onStepExercise(exercise.tempId, 'down')}
                                    >
                                      <ChevronDown aria-hidden />
                                    </IconButton>
                                  </>
                                )}
                                <button
                                  type="button"
                                  className={classes.removeButton}
                                  onClick={(): void => onRemoveExercise(exercise.tempId)}
                                  aria-label={t('workoutListForm.removeExercise')}
                                >
                                  ✕
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className={classes.label}>{t('workoutListForm.exerciseName')}</label>
                              <input
                                type="text"
                                value={exercise.name}
                                onChange={(e: ChangeEvent<HTMLInputElement>): void =>
                                  onUpdateExercise(exercise.tempId, 'name', e.target.value)
                                }
                                className={classes.input}
                                placeholder={t('workoutListForm.exerciseNamePlaceholder')}
                                required
                              />
                              {getServerFieldError(exerciseFieldPath(index, 'name')) && (
                                <p className={classes.fieldError}>
                                  {getServerFieldError(exerciseFieldPath(index, 'name'))}
                                </p>
                              )}
                            </div>

                            <div>
                              <label className={classes.label}>{t('workoutListForm.muscleGroup')}</label>
                              <Select
                                value={exercise.muscleGroup}
                                options={muscleGroupOptions}
                                onChange={(value: string): void => {
                                  const muscleGroup = muscleGroups.find((group: MuscleGroup) => group === value);
                                  if (muscleGroup) {
                                    onUpdateExercise(exercise.tempId, 'muscleGroup', muscleGroup);
                                  }
                                }}
                              />
                              {getServerFieldError(exerciseFieldPath(index, 'muscleGroup')) && (
                                <p className={classes.fieldError}>
                                  {getServerFieldError(exerciseFieldPath(index, 'muscleGroup'))}
                                </p>
                              )}
                            </div>

                            <div className={classes.fieldRow}>
                              <NumericField
                                label={t('workoutListForm.weightLabel')}
                                id={`weight-${exercise.tempId}`}
                                value={exercise.weight}
                                onChange={(v: number | null): void => onUpdateExercise(exercise.tempId, 'weight', v)}
                                variant="decimal"
                                size="sm"
                                error={
                                  (submitAttempted ? getExerciseNumericFieldError(exercise, 'weight') : undefined) ??
                                  getServerFieldError(exerciseFieldPath(index, 'weight'))
                                }
                              />
                              <NumericField
                                label={t('exercise.reps')}
                                id={`reps-${exercise.tempId}`}
                                value={exercise.reps}
                                onChange={(v: number | null): void => onUpdateExercise(exercise.tempId, 'reps', v)}
                                variant="integer"
                                size="sm"
                                error={
                                  (submitAttempted ? getExerciseNumericFieldError(exercise, 'reps') : undefined) ??
                                  getServerFieldError(exerciseFieldPath(index, 'reps'))
                                }
                              />
                              <NumericField
                                label={t('exercise.sets')}
                                id={`sets-${exercise.tempId}`}
                                value={exercise.sets}
                                onChange={(v: number | null): void => onUpdateExercise(exercise.tempId, 'sets', v)}
                                variant="integer"
                                size="sm"
                                error={
                                  (submitAttempted ? getExerciseNumericFieldError(exercise, 'sets') : undefined) ??
                                  getServerFieldError(exerciseFieldPath(index, 'sets'))
                                }
                              />
                            </div>
                          </div>
                        );
                      }}
                    />
                  </div>
                )}
              </div>
            </fieldset>

            <div className={classes.actions}>
              <Button
                type="button"
                variant="secondary"
                progress={submitProgress === 'idle' ? 'idle' : 'locked'}
                onClick={onCancel}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" progress={submitProgress}>
                {submitButtonText}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default WorkoutListForm;
