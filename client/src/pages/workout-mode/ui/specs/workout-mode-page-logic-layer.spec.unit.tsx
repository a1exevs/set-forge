import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';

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
  strike: (...args: unknown[]): void => strikeMock(...args),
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
  historyNumber: null,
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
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
        userId={7}
        startSession={jest.fn()}
        incrementProgress={jest.fn()}
        finishSession={finishSession}
        discardSession={jest.fn()}
      />,
    );

    await waitFor((): void => {
      expect(finishSession).toHaveBeenCalledTimes(1);
      expect(finishSession).toHaveBeenCalledWith('sess-1');
    });
  });

  it('does not auto-finish on entry when the active session is incomplete', async () => {
    const finishSession = jest.fn().mockResolvedValue(undefined);

    render(
      <WorkoutModePageLogicLayer
        workoutList={WORKOUT_LIST}
        session={SESSION}
        userId={7}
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
        userId={7}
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

  describe('the end of a workout', () => {
    const FINISHED: WorkoutSession = {
      ...COMPLETE_ACTIVE_SESSION,
      status: 'completed',
      finishedAt: '2026-06-03T12:45:00.000Z',
      historyNumber: 1,
    };
    const TITLE = 'Forged: goblet';
    const STAMP = { selector: 'svg text' };

    // jsdom has no scrolling
    beforeAll((): void => {
      Element.prototype.scrollIntoView = jest.fn();
    });

    const finishWith = async (finished: WorkoutSession): Promise<ReturnType<typeof userEvent.setup>> => {
      const user = userEvent.setup();
      confirmDialogMock.mockResolvedValue('confirm');
      const page = (session: WorkoutSession): React.ReactElement => (
        <WorkoutModePageLogicLayer
          workoutList={WORKOUT_LIST}
          session={session}
          userId={7}
          startSession={jest.fn()}
          incrementProgress={jest.fn()}
          finishSession={jest.fn()}
          discardSession={jest.fn()}
        />
      );
      const { rerender } = render(page(SESSION));
      await user.click(screen.getByRole('button', { name: 'Finish workout' }));
      rerender(page(finished));
      return user;
    };

    it('forges the item of the workout with sparks and tells what was done', async () => {
      await finishWith(FINISHED);

      expect(screen.queryByText('FOREVER', STAMP)).not.toBeInTheDocument();
      expect(await screen.findAllByText('FOREVER', STAMP, { timeout: 4000 })).not.toHaveLength(0);
      expect(screen.getByRole('heading', { name: TITLE })).toHaveFocus();
      expect(strikeMock).toHaveBeenCalled();
      expect(screen.getByText('Sets: 3 · 1,800 kg · 45 min')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'View history' })).toHaveAttribute('href', '/history');
    });

    it('shows the result at once by a key and closes by Escape', async () => {
      const user = await finishWith(FINISHED);
      await screen.findByRole('dialog', { name: 'Workout completed' });

      await user.keyboard('{Escape}');
      expect(screen.getByRole('heading', { name: TITLE })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      await waitFor((): void => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(screen.getByText('Workout completed')).toBeInTheDocument();
    });

    it.each([
      ['the last set', { ...COMPLETE_ACTIVE_SESSION, exercises: SESSION.exercises }],
      ['the entry of an already complete workout', COMPLETE_ACTIVE_SESSION],
    ])('is forged after %s too', async (_: string, active: WorkoutSession) => {
      const user = userEvent.setup();
      const finishSession = jest.fn().mockResolvedValue(undefined);
      const page = (session: WorkoutSession): React.ReactElement => (
        <WorkoutModePageLogicLayer
          workoutList={WORKOUT_LIST}
          session={session}
          userId={7}
          startSession={jest.fn()}
          incrementProgress={jest.fn().mockResolvedValue(FINISHED)}
          finishSession={finishSession}
          discardSession={jest.fn()}
        />
      );
      const { rerender } = render(page(active), { wrapper: StrictMode });
      if (active !== COMPLETE_ACTIVE_SESSION) {
        await user.dblClick(screen.getByRole('button', { name: /^Bench Press/ }));
      } else {
        // Once, though the development mode runs the effects of a mount twice
        await waitFor((): void => expect(finishSession).toHaveBeenCalledTimes(1));
      }
      rerender(page(FINISHED));

      expect(await screen.findByRole('dialog', { name: 'Workout completed' })).toBeInTheDocument();
    });

    it('starts from the result without sparks under reduced motion', async () => {
      const matchMedia = window.matchMedia;
      window.matchMedia = ((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })) as unknown as typeof window.matchMedia;
      strikeMock.mockClear();

      await finishWith(FINISHED);

      expect(await screen.findByText('FOREVER', STAMP)).toBeInTheDocument();
      expect(strikeMock).not.toHaveBeenCalled();
      window.matchMedia = matchMedia;
    });

    it.each([
      [1, 'Only an ingot'],
      [2, 'Unfinished: goblet'],
    ])('%i of 3 sets: stops without a stamp at "%s"', async (completedSets, title) => {
      const exercises = SESSION.exercises.map(exercise => ({ ...exercise, sets: 3, completedSets }));
      await finishWith({ ...FINISHED, exercises });

      await waitFor((): void => expect(screen.getByRole('heading', { name: title })).toHaveFocus(), { timeout: 4000 });
      expect(document.querySelector('svg text')).not.toBeInTheDocument();
    });

    it('forges nothing without a logged set', async () => {
      await finishWith({
        ...FINISHED,
        exercises: SESSION.exercises.map(exercise => ({ ...exercise, completedSets: 0 })),
      });

      expect(await screen.findByText('Workout completed')).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
