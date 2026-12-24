import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { CreateWorkoutListDto } from '@entities/workout-list';
import { ApiRequestError } from '@shared/api';

import CreateWorkoutPageLogicLayer from '../create-workout-page-logic-layer';

const navigateMock = jest.fn();
const toastSuccessMock = jest.fn();
const toastErrorMock = jest.fn();

jest.mock('@shared/lib', () => ({
  ...jest.requireActual('@shared/lib'),
  toastSuccess: (...args: unknown[]): void => toastSuccessMock(...args),
  toastError: (...args: unknown[]): void => toastErrorMock(...args),
}));

jest.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

jest.mock('@widgets/workout-list-form', () => ({
  ...jest.requireActual('@widgets/workout-list-form'),
  WorkoutListForm: ({
    onSubmit,
    onCancel,
    serverFieldErrors,
  }: {
    onSubmit: (dto: CreateWorkoutListDto) => void | Promise<void>;
    onCancel: () => void;
    serverFieldErrors?: Record<string, string>;
  }) => (
    <div>
      <output data-testid="server-field-errors">{JSON.stringify(serverFieldErrors ?? {})}</output>
      <button
        type="button"
        onClick={(): void => {
          void onSubmit({
            name: 'Push Day',
            description: 'Chest',
            exercises: [
              {
                name: 'Bench Press',
                muscleGroup: 'chest',
                weight: 60,
                reps: 10,
                sets: 3,
              },
            ],
          });
        }}
      >
        Create List
      </button>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </div>
  ),
}));

const CREATE_DTO: CreateWorkoutListDto = {
  name: 'Push Day',
  description: 'Chest',
  exercises: [
    {
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
    },
  ],
};

describe('CreateWorkoutPageLogicLayer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates the list, shows success toast, and navigates home', async () => {
    const user = userEvent.setup();
    const onCreate = jest.fn().mockResolvedValue(undefined);

    render(<CreateWorkoutPageLogicLayer onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: 'Create List' }));

    await waitFor((): void => {
      expect(onCreate).toHaveBeenCalledWith(CREATE_DTO);
      expect(toastSuccessMock).toHaveBeenCalledWith('Workout list created');
      expect(navigateMock).toHaveBeenCalledWith({ to: '/lists' });
      expect(toastErrorMock).not.toHaveBeenCalled();
    });
  });

  it('shows error toast and does not navigate when create fails', async () => {
    const user = userEvent.setup();
    const error = new Error('Network error');
    const onCreate = jest.fn().mockRejectedValue(error);

    render(<CreateWorkoutPageLogicLayer onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: 'Create List' }));

    await waitFor((): void => {
      expect(onCreate).toHaveBeenCalledWith(CREATE_DTO);
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to create workout list');
      expect(toastSuccessMock).not.toHaveBeenCalled();
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  it('hands the field errors to the form and toasts the rest', async () => {
    const user = userEvent.setup();
    const onCreate = jest.fn().mockRejectedValue(
      new ApiRequestError(400, {
        data: null,
        messages: [],
        fieldsErrors: [
          { code: 'NUMERIC_MUST_NOT_BE_LESS_THAN_N', params: { min: 1 }, field: 'exercises.0.sets', message: '' },
          { code: 'BAD_REQUEST', params: {}, message: 'Bad request' },
        ],
        resultCode: 1,
      }),
    );

    render(<CreateWorkoutPageLogicLayer onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: 'Create List' }));

    await waitFor((): void => {
      expect(screen.getByTestId('server-field-errors')).toHaveTextContent(
        JSON.stringify({ 'exercises.0.sets': 'Must not be less than 1' }),
      );
      expect(toastErrorMock).toHaveBeenCalledWith('Bad request');
    });
  });

  it('navigates home when Cancel is clicked', async () => {
    const user = userEvent.setup();
    const onCreate = jest.fn();

    render(<CreateWorkoutPageLogicLayer onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(navigateMock).toHaveBeenCalledWith({ to: '/lists' });
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('creates one list when Create List is pressed again while the first request is in flight', async () => {
    const user = userEvent.setup();
    let answer: () => void = (): void => undefined;
    const onCreate = jest.fn(
      () =>
        new Promise<void>((resolve): void => {
          answer = resolve;
        }),
    );

    render(<CreateWorkoutPageLogicLayer onCreate={onCreate} />);

    await user.click(screen.getByRole('button', { name: 'Create List' }));
    await user.click(screen.getByRole('button', { name: 'Create List' }));

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(navigateMock).not.toHaveBeenCalled();

    answer();
    await waitFor((): void => expect(navigateMock).toHaveBeenCalledTimes(1));
  });
});
