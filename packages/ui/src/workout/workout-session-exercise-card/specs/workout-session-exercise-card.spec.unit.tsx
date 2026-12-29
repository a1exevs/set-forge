import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { t, tRu } from 'tests/common/translate';

import type { WorkoutSessionExercise } from '../../workout-session-exercise';
import WorkoutSessionExerciseCard from '../workout-session-exercise-card-logic-layer';

const EXERCISE: WorkoutSessionExercise = {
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
  ...EXERCISE,
  completedSets: 3,
};

describe('WorkoutSessionExerciseCard', () => {
  describe('rendering', () => {
    it('renders exercise name and muscle group', () => {
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={false} onLogSet={jest.fn()} />,
      );

      expect(screen.getByText('Bench Press')).toBeInTheDocument();
      expect(screen.getByText('Chest')).toBeInTheDocument();
    });

    it('renders weight, reps, and completed sets', () => {
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={false} onLogSet={jest.fn()} />,
      );

      expect(screen.getByText('60 kg')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('1 / 3')).toBeInTheDocument();
    });

    it('exposes an accessible button with set progress in the label', () => {
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={false} onLogSet={jest.fn()} />,
      );

      expect(screen.getByRole('button', { name: 'Bench Press: 1 of 3 sets' })).toBeInTheDocument();
    });

    it.each([
      ['before its first set', { ...EXERCISE, completedSets: 0 }, true, false, true],
      ['between its sets', EXERCISE, true, false, true],
      ['out of turn', EXERCISE, false, false, false],
      ['done', COMPLETED_EXERCISE, true, false, false],
      ['in an ended workout', EXERCISE, true, true, false],
    ])('is the current one or not: %s', (_state, exercise, isInTurn, isFinished, isCurrent) => {
      render(
        <WorkoutSessionExerciseCard
          t={t}
          language="en"
          exercise={exercise}
          isFinished={isFinished}
          isInTurn={isInTurn}
          onLogSet={jest.fn()}
        />,
      );

      const card = screen.getByRole('button');
      expect(card).toHaveTextContent('Now');
      if (isCurrent) {
        expect(card).toHaveAttribute('aria-current', 'true');
        expect(card).toHaveClass('current');
      } else {
        expect(card).not.toHaveAttribute('aria-current');
        expect(card).not.toHaveClass('current');
      }
    });

    it('hides the hint of a card out of turn from the eye and keeps it in the description of the button', () => {
      render(
        <WorkoutSessionExerciseCard
          t={t}
          language="en"
          exercise={EXERCISE}
          isFinished={false}
          isInTurn={false}
          onLogSet={jest.fn()}
        />,
      );

      expect(screen.getByText('Double tap to log a set')).toHaveClass('statusUnseen');
      expect(screen.getByRole('button')).toHaveAccessibleDescription(/Double tap to log a set/);
    });

    it('shows double-tap hint when incomplete and not finished', () => {
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={false} onLogSet={jest.fn()} />,
      );

      expect(screen.getByText('Double tap to log a set')).toBeInTheDocument();
    });

    it('says the exercise is completed instead of the hint', () => {
      render(
        <WorkoutSessionExerciseCard
          t={t}
          language="en"
          exercise={COMPLETED_EXERCISE}
          isFinished={false}
          onLogSet={jest.fn()}
        />,
      );

      expect(screen.getByText('Completed')).toBeInTheDocument();
      expect(screen.queryByText('Double tap to log a set')).not.toBeInTheDocument();
    });

    it('says the exercise is not finished once the workout is over', () => {
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={true} onLogSet={jest.fn()} />,
      );

      expect(screen.getByText('Not finished')).toBeInTheDocument();
      expect(screen.queryByText('Double tap to log a set')).not.toBeInTheDocument();
    });

    it('tells a done exercise by more than its color', () => {
      const cardOf = (exercise: WorkoutSessionExercise): HTMLElement => {
        const { unmount } = render(
          <WorkoutSessionExerciseCard
            t={t}
            language="en"
            exercise={exercise}
            isFinished={false}
            onLogSet={jest.fn()}
          />,
        );
        const card = screen.getByRole('button');
        unmount();
        return card;
      };

      expect(cardOf(EXERCISE).querySelector('.shown')).toBeNull();
      expect(cardOf(EXERCISE)).not.toHaveClass('done');
      expect(cardOf(COMPLETED_EXERCISE).querySelector('.shown')).not.toBeNull();
      expect(cardOf(COMPLETED_EXERCISE)).toHaveClass('done');
    });
  });

  describe('interactions', () => {
    const renderCard = (): { card: HTMLElement; onLogSet: jest.Mock } => {
      const onLogSet = jest.fn();
      render(
        <WorkoutSessionExerciseCard t={t} language="en" exercise={EXERCISE} isFinished={false} onLogSet={onLogSet} />,
      );
      return { card: screen.getByRole('button', { name: 'Bench Press: 1 of 3 sets' }), onLogSet };
    };

    const touch = (card: HTMLElement, size: number): void => {
      const pointerDown = createEvent.pointerDown(card);
      Object.defineProperties(pointerDown, { width: { value: size }, height: { value: size } });
      fireEvent(card, pointerDown);
    };

    it('logs a set by a double tap and not by a single one', () => {
      jest.useFakeTimers();
      const { card, onLogSet } = renderCard();

      fireEvent.click(card, { detail: 1 });
      jest.advanceTimersByTime(400);
      fireEvent.click(card, { detail: 1 });
      expect(onLogSet).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      fireEvent.click(card, { detail: 2 });
      expect(onLogSet).toHaveBeenCalledTimes(1);
      expect(onLogSet).toHaveBeenCalledWith('sx-1');
      jest.useRealTimers();
    });

    it('logs a set by one press of Enter or Space, and by one click of assistive technology', async () => {
      const { card, onLogSet } = renderCard();

      card.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      expect(onLogSet).toHaveBeenCalledTimes(2);

      fireEvent.click(card, { detail: 0 });
      expect(onLogSet).toHaveBeenCalledTimes(3);
    });

    it('logs a set by one press of VoiceOver on iOS, and takes the next finger for a finger', () => {
      const { card, onLogSet } = renderCard();

      touch(card, 0);
      fireEvent.click(card, { detail: 1 });
      expect(onLogSet).toHaveBeenCalledTimes(1);

      touch(card, 40);
      fireEvent.click(card, { detail: 1 });
      expect(onLogSet).toHaveBeenCalledTimes(1);
    });

    it('takes a finger for a finger after a press of VoiceOver that ended without a click', () => {
      const { card, onLogSet } = renderCard();

      touch(card, 0);
      touch(card, 40);
      fireEvent.click(card, { detail: 1 });

      expect(onLogSet).not.toHaveBeenCalled();
    });

    it('does not log sets while a key is held', () => {
      const { card, onLogSet } = renderCard();

      fireEvent.keyDown(card, { key: 'Enter' });
      fireEvent.keyDown(card, { key: 'Enter', repeat: true });
      fireEvent.keyDown(card, { key: 'Enter', repeat: true });

      expect(onLogSet).toHaveBeenCalledTimes(1);
    });

    it('says the weight and the reps besides the name, and that a done exercise takes no more', () => {
      const { card } = renderCard();
      expect(card).toHaveAccessibleDescription(/60 kg.*10/);
      expect(card).not.toHaveAttribute('aria-disabled');

      render(
        <WorkoutSessionExerciseCard
          t={t}
          language="en"
          exercise={COMPLETED_EXERCISE}
          isFinished={false}
          onLogSet={jest.fn()}
        />,
      );
      expect(screen.getByRole('button', { name: 'Bench Press: 3 of 3 sets' })).toHaveAttribute('aria-disabled', 'true');
    });
  });

  // AC-2 of #112: the sets in the plural form of the language; in Russian after «из» — из 1 / 21 подхода, из 3 / 5 / 11 подходов
  it.each([
    ['ru', 1, 'Bench Press: 0 из 1 подхода'],
    ['ru', 2, 'Bench Press: 0 из 2 подходов'],
    ['ru', 5, 'Bench Press: 0 из 5 подходов'],
    ['ru', 11, 'Bench Press: 0 из 11 подходов'],
    ['ru', 21, 'Bench Press: 0 из 21 подхода'],
    ['ru', 22, 'Bench Press: 0 из 22 подходов'],
    ['en', 1, 'Bench Press: 0 of 1 set'],
    ['en', 2, 'Bench Press: 0 of 2 sets'],
  ] as const)('names the card in %s with %i sets in the right plural form', (language, sets, name) => {
    render(
      <WorkoutSessionExerciseCard
        t={language === 'ru' ? tRu : t}
        language={language}
        exercise={{ ...EXERCISE, completedSets: 0, sets }}
        isFinished={false}
        onLogSet={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });
});
