import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { answerWith } from 'tests/common/answer-confirm';

import type { WorkoutList } from '@entities/workout-list';
import type { WorkoutSession } from '@entities/workout-session';
import { ApiRequestError } from '@shared/api';
import { useLanguageStore } from '@shared/lib';

import WorkoutModePageLogicLayer from '../workout-mode-page-logic-layer';

const confirmDialogMock = jest.fn();
const toastErrorMock = jest.fn();
const strikeMock = jest.fn();

jest.mock('@shared/lib', () => ({
  ...jest.requireActual('@shared/lib'),
  useConfirm: () => confirmDialogMock,
  toastError: (...args: unknown[]): void => toastErrorMock(...args),
}));

jest.mock('../../lib/strike-finished-workout', () => ({
  strikeFinishedWorkout: (): void => strikeMock(),
}));

jest.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

jest.mock('@shared/ui', () => ({
  ...jest.requireActual('@shared/ui'),
  NotFoundMessage: ({ title }: { title: string }) => <div>{title}</div>,
}));

const WORKOUT_LIST: WorkoutList = {
  id: 'list-1',
  name: 'Push Day',
  description: 'Chest workout',
  exercises: [
    {
      id: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
    },
  ],
  createdAt: '2026-06-01T00:00:00.000Z',
  lastUsedAt: null,
};

const SESSION: WorkoutSession = {
  id: 'sess-1',
  workoutListId: 'list-1',
  workoutListName: 'Push Day',
  status: 'active',
  startedAt: '2026-06-03T12:00:00.000Z',
  finishedAt: null,
  exercises: [
    {
      id: 'sx-1',
      sourceExerciseId: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
      completedSets: 0,
    },
  ],
};

const COMPLETE_ACTIVE_SESSION: WorkoutSession = {
  ...SESSION,
  exercises: [
    {
      id: 'sx-1',
      sourceExerciseId: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
      completedSets: 3,
    },
  ],
};

describe('WorkoutModePageLogicLayer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    confirmDialogMock.mockResolvedValue('cancel');
  });

  it('renders the skeleton after 300 ms while the workout list is loading', () => {
    jest.useFakeTimers();
    render(
      <WorkoutModePageLogicLayer
        workoutList={undefined}
        session={null}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );

    expect(screen.queryByRole('status', { name: 'Loading workout' })).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(screen.getByRole('status', { name: 'Loading workout' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Back' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Start workout|Finish workout/ })).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('starts a session from preview when Start workout is clicked', async () => {
    const user = userEvent.setup();
    const startSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={null}
        startSession={startSession}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Start workout' }));

    expect(startSession).toHaveBeenCalledWith('list-1');
    expect(toastErrorMock).not.toHaveBeenCalled();
  });

  it('shows error toast when start session fails', async () => {
    const user = userEvent.setup();
    const error = new Error('Empty list');
    const startSession = jest.fn().mockRejectedValue(error);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={null}
        startSession={startSession}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Start workout' }));

    await waitFor((): void => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to start the workout');
    });
  });

  it('toasts the server error of a failed start in the chosen language', async () => {
    const user = userEvent.setup();
    act((): void => useLanguageStore.getState().setLanguage('ru'));
    const startSession = jest.fn().mockRejectedValue(
      new ApiRequestError(400, {
        data: null,
        messages: ['Bad request'],
        fieldsErrors: [{ code: 'BAD_REQUEST', params: {}, message: 'Bad request' }],
        resultCode: 1,
      }),
    );

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={null}
        startSession={startSession}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Начать тренировку' }));

    await waitFor((): void => {
      expect(toastErrorMock).toHaveBeenCalledWith('Некорректный запрос');
    });
  });

  it('finishes the session when confirm returns confirm', async () => {
    const user = userEvent.setup();
    confirmDialogMock.mockImplementation(answerWith('confirm'));
    const finishSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Finish workout' }));

    await waitFor((): void => {
      expect(confirmDialogMock).toHaveBeenCalledWith(
        expect.objectContaining({
          alternateText: 'Discard',
          confirmationText: 'Finish',
          cancellationText: 'Cancel',
          description:
            'Finish saves the workout to your history. Discard deletes it without saving. Cancel takes you back to the workout.',
        }),
      );
      expect(finishSession).toHaveBeenCalledWith('sess-1');
    });
  });

  it('shows error toast when finish session fails', async () => {
    const user = userEvent.setup();
    confirmDialogMock.mockImplementation(answerWith('confirm'));
    const error = new Error('Finish failed');
    const finishSession = jest.fn().mockRejectedValue(error);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Finish workout' }));

    await waitFor((): void => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to finish the workout');
    });
  });

  it('discards the session when confirm returns alternate', async () => {
    const user = userEvent.setup();
    confirmDialogMock.mockImplementation(answerWith('alternate'));
    const discardSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={discardSession}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Finish workout' }));

    await waitFor((): void => {
      expect(discardSession).toHaveBeenCalledWith('sess-1');
    });
  });

  it('does nothing when confirm returns cancel', async () => {
    const user = userEvent.setup();
    confirmDialogMock.mockResolvedValue('cancel');
    const finishSession = jest.fn();
    const discardSession = jest.fn();

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={discardSession}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Finish workout' }));

    await waitFor((): void => {
      expect(finishSession).not.toHaveBeenCalled();
      expect(discardSession).not.toHaveBeenCalled();
    });
  });

  it('throws sparks when a tap logs a set', () => {
    const drawing = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn().mockResolvedValue(SESSION)}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );
    const card = screen.getByRole('button', { name: /Bench Press/ });

    fireEvent.pointerDown(card);
    fireEvent.click(card, { detail: 0 });

    expect(drawing).toHaveBeenCalledTimes(1);
    drawing.mockRestore();
  });

  // @invariant workout-session/finish-on-entry-if-complete
  it('auto-finishes once on entry when an active session is already fully complete', async () => {
    const finishSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={COMPLETE_ACTIVE_SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={jest.fn()}
      />,
    );

    await waitFor((): void => {
      expect(finishSession).toHaveBeenCalledTimes(1);
      expect(finishSession).toHaveBeenCalledWith('sess-1');
      expect(strikeMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('with reduced motion', () => {
    const originalMatchMedia = window.matchMedia;

    beforeEach(() => {
      window.matchMedia = jest.fn((query: string) => ({
        matches: query.includes('reduce'),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })) as unknown as typeof window.matchMedia;
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    it('finishes the workout without sparks', async () => {
      const finishSession = jest.fn().mockResolvedValue(undefined);

      render(
        <WorkoutModePageLogicLayer
          workoutList={WORKOUT_LIST}
          session={COMPLETE_ACTIVE_SESSION}
          startSession={jest.fn()}
          incrementProgress={jest.fn()}
          finishSession={finishSession}
          discardSession={jest.fn()}
        />,
      );

      await waitFor((): void => {
        expect(finishSession).toHaveBeenCalledTimes(1);
      });
      await act(async () => {});

      expect(strikeMock).not.toHaveBeenCalled();
    });
  });

  it('does not auto-finish on entry when the active session is incomplete', async () => {
    const finishSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={jest.fn()}
      />,
    );

    await waitFor((): void => {
      expect(screen.getByRole('button', { name: 'Finish workout' })).toBeInTheDocument();
    });

    expect(finishSession).not.toHaveBeenCalled();
  });

  it('shows Start progress like every action button and starts one session on a double press', async () => {
    const user = userEvent.setup();
    const startSession = jest.fn(() => new Promise<void>((): void => undefined));

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={null}
        startSession={startSession}
        incrementProgress={jest.fn()}
        finishSession={jest.fn()}
        discardSession={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Start workout' }));
    await user.click(screen.getByRole('button', { name: 'Start workout' }));

    expect(startSession).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Start workout' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Starting…')).not.toBeInTheDocument();
  });
});
