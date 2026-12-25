import { act, render, screen } from '@testing-library/react';
import type { JSX, ReactNode } from 'react';

import type { WorkoutSession } from '@entities/workout-session';

import HistoryPageLogicLayer from '../history-page-logic-layer';

jest.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

jest.mock('@widgets/main-tabs-bar', () => ({
  MainTabsBar: (): JSX.Element => <nav />,
  useMainTabSwipe: (): { current: null } => ({ current: null }),
}));

const SESSION: WorkoutSession = {
  id: 'sess-1',
  workoutListId: 'list-1',
  workoutListName: 'Push Day',
  status: 'completed',
  startedAt: '2026-06-01T10:00:00.000Z',
  finishedAt: '2026-06-01T11:00:00.000Z',
  historyNumber: null,
  exercises: [],
};

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

describe('HistoryPageLogicLayer', () => {
  const observed: { callback: ObserverCallback; node: Element }[] = [];

  beforeEach(() => {
    jest.useFakeTimers();
    observed.length = 0;
    window.IntersectionObserver = jest.fn((callback: ObserverCallback) => ({
      observe: (node: Element): void => {
        observed.push({ callback, node });
      },
      disconnect: (): void => undefined,
    })) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loads the next page once the skeleton of the first one has gone', () => {
    const fetchNextPage = jest.fn();
    const props = { total: 25, userId: 7, isError: false, isFetchingNextPage: false, hasMore: true, fetchNextPage };
    const { rerender } = render(<HistoryPageLogicLayer {...props} sessions={[]} isLoading />);

    act(() => {
      jest.advanceTimersByTime(300);
    });
    // The first page answers while its skeleton is still held: the list and its sentinel come once the hold ends
    rerender(<HistoryPageLogicLayer {...props} sessions={[SESSION]} isLoading={false} />);
    act(() => {
      jest.advanceTimersByTime(500);
    });

    const sentinel = observed.at(-1);
    expect(sentinel).toBeDefined();
    act(() => {
      sentinel?.callback([{ isIntersecting: true }]);
    });

    expect(fetchNextPage).toHaveBeenCalledTimes(1);
  });

  // @invariant workout-session/forged-item-of-its-own
  it('shows what a workout has forged, how far it came, and says so when nothing was', () => {
    const finished = { ...SESSION, historyNumber: 1 };
    const props = { total: 1, userId: 7, isLoading: false, isError: false, isFetchingNextPage: false, hasMore: false };
    const exercise = { id: 'ex-1', sourceExerciseId: null, name: 'Squat', muscleGroup: 'legs' as const };
    const withSets = (completedSets: number): typeof finished => ({
      ...finished,
      exercises: [{ ...exercise, weight: 80, reps: 5, sets: 3, completedSets }],
    });
    const { rerender } = render(
      <HistoryPageLogicLayer {...props} fetchNextPage={jest.fn()} sessions={[withSets(3)]} />,
    );
    expect(screen.getByText(/^Forged: goblet · /)).toBeInTheDocument();

    rerender(<HistoryPageLogicLayer {...props} fetchNextPage={jest.fn()} sessions={[withSets(2)]} />);
    expect(screen.getByText(/^Unfinished: goblet · /)).toBeInTheDocument();

    rerender(<HistoryPageLogicLayer {...props} fetchNextPage={jest.fn()} sessions={[withSets(1)]} />);
    expect(screen.getByText(/^Only an ingot · /)).toBeInTheDocument();

    rerender(<HistoryPageLogicLayer {...props} fetchNextPage={jest.fn()} sessions={[withSets(0)]} />);
    expect(screen.getByText('Nothing forged')).toBeInTheDocument();
  });
});
