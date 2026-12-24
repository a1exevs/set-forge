import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JSX } from 'react';

import { answerWith } from 'tests/common/answer-confirm';

import type { WorkoutList } from '@entities/workout-list';
import { type ConfirmOptions, useLanguageStore } from '@shared/lib';

import HomePageLogicLayer from '../home-page-logic-layer';

const confirmDialogMock = jest.fn();
const toastSuccessMock = jest.fn();
const toastErrorMock = jest.fn();

jest.mock('@shared/lib', () => ({
  ...jest.requireActual('@shared/lib'),
  useConfirm: () => confirmDialogMock,
  toastSuccess: (...args: unknown[]): void => toastSuccessMock(...args),
  toastError: (...args: unknown[]): void => toastErrorMock(...args),
  downloadJsonFile: jest.fn(),
}));

jest.mock('@tanstack/react-router', () => ({
  Link: ({ children, to, ...rest }: { children: React.ReactNode; to: string; 'aria-label'?: string }) => (
    <a href={to} aria-label={rest['aria-label']}>
      {children}
    </a>
  ),
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }): string =>
    select({ location: { pathname: '/lists' } }),
  useNavigate: () => jest.fn(),
}));

jest.mock('@widgets/main-tabs-bar', () => ({
  useMainTabSwipe: (): { current: null } => ({ current: null }),
  MainTabsBar: () => null,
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

// jsdom's File has no text(); the page reads the chosen file with it
const importFile = (lists = 1): File => {
  const json = JSON.stringify({ version: 1, workoutLists: Array.from({ length: lists }, () => ({ name: 'Leg Day' })) });
  const file = new File([json], 'lists.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: (): Promise<string> => Promise.resolve(json) });
  return file;
};

describe('HomePageLogicLayer', () => {
  const deleteWorkoutList = jest.fn(async (_id: string): Promise<void> => undefined);
  const clearWorkoutSessionCachesForDeletedList = jest.fn((_workoutListId: string): void => undefined);

  beforeEach(() => {
    jest.clearAllMocks();
    confirmDialogMock.mockImplementation(answerWith(true));
  });

  it('deletes the list and clears workout session caches after confirmation', async () => {
    const user = userEvent.setup();

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Workout list actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    await waitFor(() => {
      expect(deleteWorkoutList).toHaveBeenCalledWith('list-1');
      expect(clearWorkoutSessionCachesForDeletedList).toHaveBeenCalledWith('list-1');
      expect(toastSuccessMock).toHaveBeenCalledWith('Workout list deleted');
      expect(toastErrorMock).not.toHaveBeenCalled();
    });
  });

  it('shows error toast when delete fails', async () => {
    const user = userEvent.setup();
    const error = new Error('Delete failed');
    deleteWorkoutList.mockRejectedValueOnce(error);

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Workout list actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to delete workout list');
      expect(toastSuccessMock).not.toHaveBeenCalled();
      expect(clearWorkoutSessionCachesForDeletedList).not.toHaveBeenCalled();
    });
  });

  it('does not delete or clear caches when confirmation is cancelled', async () => {
    confirmDialogMock.mockResolvedValue(false);
    const user = userEvent.setup();

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Workout list actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    await waitFor(() => {
      expect(confirmDialogMock).toHaveBeenCalled();
    });

    expect(deleteWorkoutList).not.toHaveBeenCalled();
    expect(clearWorkoutSessionCachesForDeletedList).not.toHaveBeenCalled();
  });

  it('exports lists and shows success toast', async () => {
    const user = userEvent.setup();
    const exportData = { version: 1 as const, exportedAt: '2026-01-01', workoutLists: [] };
    const exportAllWorkoutLists = jest.fn().mockResolvedValue(exportData);

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={exportAllWorkoutLists}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Export workout lists' }));

    await waitFor(() => {
      expect(exportAllWorkoutLists).toHaveBeenCalled();
      expect(toastSuccessMock).toHaveBeenCalledWith('Workout lists exported');
      expect(toastErrorMock).not.toHaveBeenCalled();
    });
  });

  it('shows error toast when export fails', async () => {
    const user = userEvent.setup();
    const error = new Error('Export failed');
    const exportAllWorkoutLists = jest.fn().mockRejectedValue(error);

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={exportAllWorkoutLists}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Export workout lists' }));

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to export workout lists');
      expect(toastSuccessMock).not.toHaveBeenCalled();
    });
  });

  it('shows the skeleton after 300 ms while the lists load, not the empty state', () => {
    jest.useFakeTimers();
    render(
      <HomePageLogicLayer
        workoutLists={[]}
        isLoading
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    expect(screen.queryByRole('status', { name: 'Loading workout lists' })).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(screen.getByRole('status', { name: 'Loading workout lists' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('No workout lists yet')).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('exports once when Export is pressed again while the first request is in flight', async () => {
    const user = userEvent.setup();
    const exportAllWorkoutLists = jest.fn(() => new Promise<never>((): void => undefined));

    render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={exportAllWorkoutLists}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Export workout lists' }));
    await user.click(screen.getByRole('button', { name: 'Export workout lists' }));

    expect(exportAllWorkoutLists).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Export workout lists' })).toHaveAttribute('aria-busy', 'true');
  });

  it('imports the file inside its confirmation and reports success after it closes', async () => {
    const user = userEvent.setup();
    const importWorkoutLists = jest.fn().mockResolvedValue(undefined);
    const file = importFile();

    const { container } = render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={importWorkoutLists}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('file input not found');
    }
    await user.upload(input, file);

    await waitFor((): void => {
      expect(importWorkoutLists).toHaveBeenCalledTimes(1);
      expect(toastSuccessMock).toHaveBeenCalledWith('Workout lists imported');
    });
    const [options] = confirmDialogMock.mock.calls[0] as [ConfirmOptions];
    expect(options.onConfirm).toBeDefined();
  });

  // AC-2 of #112: the count in the plural form of the chosen language. Russian has one / few / many — 11–14 are many
  // and 21, 22 go back to one and few, so a text put under the wrong form shows here.
  it.each([
    ['ru', 1, 'Импортировать 1 список тренировок?'],
    ['ru', 2, 'Импортировать 2 списка тренировок?'],
    ['ru', 5, 'Импортировать 5 списков тренировок?'],
    ['ru', 11, 'Импортировать 11 списков тренировок?'],
    ['ru', 21, 'Импортировать 21 список тренировок?'],
    ['ru', 22, 'Импортировать 22 списка тренировок?'],
    ['en', 1, 'Import 1 workout list?'],
    ['en', 2, 'Import 2 workout lists?'],
  ] as const)('asks in %s to import %i lists in the right plural form', async (language, lists, question) => {
    act((): void => useLanguageStore.getState().setLanguage(language));
    confirmDialogMock.mockResolvedValue(false);
    const user = userEvent.setup();
    const { container } = render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('file input not found');
    }
    await user.upload(input, importFile(lists));

    await waitFor((): void => expect(confirmDialogMock).toHaveBeenCalled());
    const [options] = confirmDialogMock.mock.calls[0] as [ConfirmOptions];
    expect(options.description).toBe(question);
  });

  it('keeps the import confirmation open with an error toast when the import fails', async () => {
    const user = userEvent.setup();
    const error = new Error('Import failed');
    const importWorkoutLists = jest.fn().mockRejectedValue(error);
    const file = importFile();

    const { container } = render(
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={false}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={importWorkoutLists}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={null}
        recapAvailable={false}
        dismissedRecapYear={null}
        dismissRecap={jest.fn()}
      />,
    );

    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('file input not found');
    }
    await user.upload(input, file);

    await waitFor((): void => expect(toastErrorMock).toHaveBeenCalledWith('Failed to import workout lists'));
    expect(toastSuccessMock).not.toHaveBeenCalled();
  });

  describe('recap banner', () => {
    type RecapProps = {
      isLoading?: boolean;
      recapYear?: number | null;
      recapAvailable?: boolean;
      dismissedRecapYear?: number | null;
      dismissRecap?: (year: number) => void;
    };

    const homeWith = ({
      isLoading = false,
      recapYear = 2026,
      recapAvailable = true,
      dismissedRecapYear = null,
      dismissRecap = jest.fn(),
    }: RecapProps): JSX.Element => (
      <HomePageLogicLayer
        workoutLists={[WORKOUT_LIST]}
        isLoading={isLoading}
        deleteWorkoutList={deleteWorkoutList}
        clearWorkoutSessionCachesForDeletedList={clearWorkoutSessionCachesForDeletedList}
        exportAllWorkoutLists={jest.fn()}
        importWorkoutLists={jest.fn()}
        onEdit={jest.fn()}
        formatDate={(iso: string): string => iso}
        recapYear={recapYear}
        recapAvailable={recapAvailable}
        dismissedRecapYear={dismissedRecapYear}
        dismissRecap={dismissRecap}
      />
    );

    it('shows the ready recap above the lists, opening the recap', () => {
      render(homeWith({}));

      expect(screen.getByText('Your 2026 recap is ready')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Open the 2026 recap' })).toHaveAttribute('href', '/recap');
    });

    it.each([
      ['outside the window', { recapYear: null }],
      ['without a completed workout this year', { recapAvailable: false }],
      ['closed for this year on this device', { dismissedRecapYear: 2026 }],
    ])('shows no banner %s', (_case: string, props: RecapProps) => {
      render(homeWith(props));
      expect(screen.queryByText('Your 2026 recap is ready')).not.toBeInTheDocument();
    });

    it('shows the banner again in the next window after it was closed in the last one', () => {
      render(homeWith({ recapYear: 2027, dismissedRecapYear: 2026 }));
      expect(screen.getByText('Your 2027 recap is ready')).toBeInTheDocument();
    });

    it('remembers the cross for the year of the recap', async () => {
      const dismissRecap = jest.fn();
      render(homeWith({ dismissRecap }));

      await userEvent.click(screen.getByRole('button', { name: 'Hide the recap banner' }));
      expect(dismissRecap).toHaveBeenCalledWith(2026);
    });

    it('keeps the keyboard focus on the page content when the cross takes the banner away', async () => {
      const { rerender } = render(homeWith({}));
      screen.getByRole('button', { name: 'Hide the recap banner' }).focus();
      await userEvent.keyboard('{Enter}');
      rerender(homeWith({ dismissedRecapYear: 2026 }));

      expect(screen.queryByText('Your 2026 recap is ready')).not.toBeInTheDocument();
      expect(screen.getByRole('main')).toHaveFocus();
    });

    it('waits for the lists: no banner over the skeleton, a reveal when it comes after them', async () => {
      const { rerender, container } = render(homeWith({ isLoading: true }));
      expect(screen.queryByText('Your 2026 recap is ready')).not.toBeInTheDocument();

      rerender(homeWith({ recapAvailable: false }));
      await screen.findByText(WORKOUT_LIST.name);
      rerender(homeWith({}));

      expect(screen.getByText('Your 2026 recap is ready')).toBeInTheDocument();
      expect(container.querySelector('[data-animate]')).not.toBeNull();
    });

    it('shows the banner without a reveal when it is ready together with the lists', () => {
      const { container } = render(homeWith({}));
      expect(container.querySelector('[data-animate]')).toBeNull();
    });
  });
});
