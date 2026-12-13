import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { fetchYearRecap } from '../../api/workout-session-api';
import { useYearRecapAvailability } from '../use-year-recap-availability';
import type { YearRecap } from '../year-recap';

jest.mock('../../api/workout-session-api', () => ({
  ...jest.requireActual('../../api/workout-session-api'),
  fetchYearRecap: jest.fn(),
}));

const mockedFetchYearRecap = fetchYearRecap as jest.MockedFunction<typeof fetchYearRecap>;

const IN_WINDOW = new Date(2026, 11, 20, 12, 0);
const OUTSIDE = new Date(2026, 11, 4, 12, 0);

const recapOf = (version: YearRecap['version']): YearRecap => ({ year: 2026, version, workouts: 0, details: null });

const renderAvailability = (
  now: Date,
): ReturnType<typeof renderHook<ReturnType<typeof useYearRecapAvailability>, unknown>> => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useYearRecapAvailability(true, now), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe('useYearRecapAvailability', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('asks nothing and offers nothing outside the window', () => {
    const { result } = renderAvailability(OUTSIDE);

    expect(result.current).toEqual({ year: null, available: false });
    expect(mockedFetchYearRecap).not.toHaveBeenCalled();
  });

  it.each([
    ['starter', true],
    ['full', true],
    ['none', false],
  ] as const)('reads a %s recap as available: %s', async (version, available) => {
    mockedFetchYearRecap.mockResolvedValue(recapOf(version));
    const { result } = renderAvailability(IN_WINDOW);

    expect(result.current.available).toBe(false);
    await waitFor(() => expect(mockedFetchYearRecap).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current).toEqual({ year: 2026, available }));
  });

  it('offers nothing when the request fails', async () => {
    mockedFetchYearRecap.mockRejectedValue(new Error('offline'));
    const { result } = renderAvailability(IN_WINDOW);

    await waitFor(() => expect(mockedFetchYearRecap).toHaveBeenCalledTimes(1));
    expect(result.current).toEqual({ year: 2026, available: false });
  });
});
