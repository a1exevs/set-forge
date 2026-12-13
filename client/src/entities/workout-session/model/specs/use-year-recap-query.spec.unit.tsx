import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { fetchYearRecap } from '../../api/workout-session-api';
import { useYearRecapQuery } from '../use-workout-session-queries';
import { workoutSessionQueryKeys } from '../workout-session-query-keys';
import type { YearRecap } from '../year-recap';

jest.mock('../../api/workout-session-api', () => ({
  ...jest.requireActual('../../api/workout-session-api'),
  fetchYearRecap: jest.fn(),
}));

const mockedFetchYearRecap = fetchYearRecap as jest.MockedFunction<typeof fetchYearRecap>;

const STARTER: YearRecap = { year: 2026, version: 'starter', workouts: 2, details: null };

const renderWithClient = (
  queryClient: QueryClient,
): ReturnType<typeof renderHook<ReturnType<typeof useYearRecapQuery>, unknown>> =>
  renderHook(() => useYearRecapQuery(2026, 'Europe/Moscow'), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

describe('useYearRecapQuery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads the recap of the year in the given time zone', async () => {
    mockedFetchYearRecap.mockResolvedValue(STARTER);
    const { result } = renderWithClient(new QueryClient({ defaultOptions: { queries: { retry: false } } }));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockedFetchYearRecap).toHaveBeenCalledWith(2026, 'Europe/Moscow');
    expect(result.current.data).toEqual(STARTER);
  });

  it('loads again when the history is invalidated', async () => {
    mockedFetchYearRecap.mockResolvedValue(STARTER);
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderWithClient(queryClient);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    await queryClient.invalidateQueries({ queryKey: workoutSessionQueryKeys.historyRoot });

    expect(mockedFetchYearRecap).toHaveBeenCalledTimes(2);
  });
});
