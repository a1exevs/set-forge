import { fireEvent, render, type RenderResult, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

import { ConfirmDialogProvider } from '@shared/ui';

import WorkoutListForm from '../workout-list-form-logic-layer';

jest.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

const mockOnSubmit = jest.fn();
const mockOnCancel = jest.fn();

const defaultProps = {
  mode: 'create' as const,
  onSubmit: mockOnSubmit,
  onCancel: mockOnCancel,
};

const initialDataEdit = {
  id: 'list-1',
  name: 'Push Day',
  description: 'Chest, shoulders',
  exercises: [
    {
      id: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest' as const,
      weight: 80,
      reps: 10,
      sets: 3,
    },
  ],
  createdAt: '2024-01-01T00:00:00Z',
  lastUsedAt: null,
};

describe('WorkoutListForm', () => {
  beforeEach((): void => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
  });

  describe('rendering', () => {
    it('renders create mode with empty form', () => {
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByRole('heading', { name: 'New Workout List' })).toBeInTheDocument();
      expect(screen.getByLabelText(/List Name/)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Push Day/)).toBeInTheDocument();
      expect(screen.getByText('Add exercises to your list')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Create List' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    it('renders edit mode with pre-filled data', () => {
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} mode="edit" initialData={initialDataEdit} />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByRole('heading', { name: /Editing Push Day/ })).toBeInTheDocument();
      expect(screen.getByDisplayValue('Push Day')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Chest, shoulders')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Bench Press')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });

    it('renders NotFoundMessage when edit mode has no initialData', () => {
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} mode="edit" onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByText('Workout list not found')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Back to Home' })).toBeInTheDocument();
    });
  });

  describe('validation', () => {
    // @invariant workout-list/form-validation
    it('shows confirm when submitting with empty name', async () => {
      const { container } = render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      const form = container.querySelector('form');
      if (form) {
        fireEvent.submit(form);
      }

      await waitFor((): void => {
        expect(screen.getByText('Please enter a list name')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    // @invariant workout-list/form-validation
    it('shows confirm when submitting with no exercises', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      await user.type(screen.getByPlaceholderText(/Push Day/), 'My List');
      await user.click(screen.getByRole('button', { name: 'Create List' }));

      await waitFor((): void => {
        expect(screen.getByText('Please add at least one exercise')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    // @invariant workout-list/form-validation
    it('shows confirm when submitting with invalid exercise data', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      await user.type(screen.getByPlaceholderText(/Push Day/), 'My List');
      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));

      const form = container.querySelector('form');
      if (form) {
        fireEvent.submit(form);
      }

      await waitFor((): void => {
        expect(screen.getByText('Please check exercise data validity')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows inline error when reps cleared and does not open numeric validity dialog', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      await user.type(screen.getByPlaceholderText(/Push Day/), 'My List');
      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));
      await user.type(screen.getByPlaceholderText('Bench Press'), 'Bench Press');

      const repsInput = screen.getByRole('textbox', { name: /^reps$/i });
      await user.clear(repsInput);

      const form = container.querySelector('form');
      if (form) {
        fireEvent.submit(form);
      }

      await waitFor((): void => {
        expect(screen.getByText('Enter a valid number of reps')).toBeInTheDocument();
      });

      expect(screen.queryByText('Please check exercise data validity')).not.toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('interactions', () => {
    it('calls onCancel when Cancel is clicked', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      await user.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('calls onSubmit with correct DTO when form is valid', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      await user.type(screen.getByPlaceholderText(/Push Day/), 'Push Day');
      await user.type(screen.getByPlaceholderText(/Chest/), 'Chest focus');
      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));

      await user.type(screen.getByPlaceholderText('Bench Press'), 'Bench Press');

      await user.click(screen.getByRole('button', { name: 'Create List' }));

      await waitFor((): void => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
      });

      const [dto] = mockOnSubmit.mock.calls[0] as [unknown];
      expect(dto).toMatchObject({
        name: 'Push Day',
        description: 'Chest focus',
        exercises: [{ name: 'Bench Press', muscleGroup: 'chest', weight: 0, reps: 10, sets: 3 }],
      });
    });

    it('adds and removes exercises', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByText('Add exercises to your list')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));
      expect(screen.getByPlaceholderText('Bench Press')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Remove exercise' }));
      expect(screen.getByText('Add exercises to your list')).toBeInTheDocument();
    });
  });

  describe('server errors', () => {
    const serverFieldErrors = {
      name: 'Must be a string',
      'exercises.0.muscleGroup': 'Must be one of: chest, back',
      'exercises.0.sets': 'Must not be less than 1',
    };

    it('shows each server error under its field', () => {
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm
            {...defaultProps}
            mode="edit"
            initialData={initialDataEdit}
            serverFieldErrors={serverFieldErrors}
          />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByText('Must be a string')).toBeInTheDocument();
      expect(screen.getByText('Must be one of: chest, back')).toBeInTheDocument();
      expect(screen.getByText('Must not be less than 1')).toBeInTheDocument();
    });

    it('drops the server error of a field the user edits, and keeps the others', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm
            {...defaultProps}
            mode="edit"
            initialData={initialDataEdit}
            serverFieldErrors={serverFieldErrors}
          />
        </ConfirmDialogProvider>,
      );

      await user.type(screen.getByLabelText('List Name *'), ' A');

      expect(screen.queryByText('Must be a string')).not.toBeInTheDocument();
      expect(screen.getByText('Must not be less than 1')).toBeInTheDocument();
    });

    it('keeps the exercise errors when an exercise is added at the end', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm
            {...defaultProps}
            mode="edit"
            initialData={initialDataEdit}
            serverFieldErrors={serverFieldErrors}
          />
        </ConfirmDialogProvider>,
      );

      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));

      expect(screen.getByText('Must not be less than 1')).toBeInTheDocument();
      expect(screen.getByText('Must be a string')).toBeInTheDocument();
    });
  });

  describe('reorder', () => {
    const threeExercises = {
      ...initialDataEdit,
      exercises: [
        { id: 'ex-1', name: 'Bench Press', muscleGroup: 'chest' as const, weight: 80, reps: 10, sets: 3 },
        { id: 'ex-2', name: 'Overhead Press', muscleGroup: 'shoulders' as const, weight: 40, reps: 8, sets: 4 },
        { id: 'ex-3', name: 'Squat', muscleGroup: 'legs' as const, weight: 100, reps: 5, sets: 5 },
      ],
    };

    const renderEdit = (
      props: { submitProgress?: 'idle' | 'shown'; serverFieldErrors?: Record<string, string> } = {},
    ): RenderResult =>
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} mode="edit" initialData={threeExercises} {...props} />
        </ConfirmDialogProvider>,
      );

    const nth = (elements: HTMLElement[], index: number): HTMLElement => {
      const element = elements[index];
      if (!element) {
        throw new Error(`no element at ${index}`);
      }
      return element;
    };

    const exerciseNames = (): string[] =>
      screen.getAllByPlaceholderText('Bench Press').map((input: HTMLElement) => (input as HTMLInputElement).value);

    it('moves an exercise up and down with its values', async () => {
      const user = userEvent.setup();
      renderEdit();

      await user.click(nth(screen.getAllByRole('button', { name: 'Move up' }), 1));
      expect(exerciseNames()).toEqual(['Overhead Press', 'Bench Press', 'Squat']);
      expect(screen.getAllByLabelText('Weight (kg)')[0]).toHaveValue('40');

      await user.click(nth(screen.getAllByRole('button', { name: 'Move down' }), 1));
      expect(exerciseNames()).toEqual(['Overhead Press', 'Squat', 'Bench Press']);
      expect(screen.getAllByLabelText('Weight (kg)')[2]).toHaveValue('80');
    });

    it('marks the edge buttons disabled, and a press on them moves nothing', async () => {
      const user = userEvent.setup();
      renderEdit();

      const up = screen.getAllByRole('button', { name: 'Move up' });
      const down = screen.getAllByRole('button', { name: 'Move down' });
      expect(up[0]).toHaveAttribute('aria-disabled', 'true');
      expect(down[2]).toHaveAttribute('aria-disabled', 'true');
      expect(up[1]).not.toHaveAttribute('aria-disabled', 'true');

      await user.click(nth(up, 0));
      await user.click(nth(down, 2));
      expect(exerciseNames()).toEqual(['Bench Press', 'Overhead Press', 'Squat']);
    });

    it('keeps the focus on the pressed button of the moved exercise', async () => {
      const user = userEvent.setup();
      renderEdit();

      await user.click(nth(screen.getAllByRole('button', { name: 'Move down' }), 0));
      await waitFor(() => expect(document.activeElement).toBe(screen.getAllByRole('button', { name: 'Move down' })[1]));
      await user.keyboard('{Enter}');

      expect(exerciseNames()).toEqual(['Overhead Press', 'Squat', 'Bench Press']);
      await waitFor(() => expect(document.activeElement).toBe(screen.getAllByRole('button', { name: 'Move down' })[2]));
    });

    it('shows no move controls for a single exercise, and shows them once a second is added', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} mode="edit" initialData={initialDataEdit} />
        </ConfirmDialogProvider>,
      );

      expect(screen.queryByRole('button', { name: 'Move up' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Drag to reorder' })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));
      expect(screen.getAllByRole('button', { name: 'Move up' })).toHaveLength(2);
      expect(screen.getAllByRole('button', { name: 'Drag to reorder' })).toHaveLength(2);
    });

    it('moves an exercise added in the form and saves the new order with the ids kept', async () => {
      const user = userEvent.setup();
      renderEdit();

      await user.click(screen.getByRole('button', { name: '+ Add Exercise' }));
      const names = screen.getAllByPlaceholderText('Bench Press');
      await user.type(nth(names, 3), 'Plank');
      await user.click(nth(screen.getAllByRole('button', { name: 'Move up' }), 3));
      await user.click(nth(screen.getAllByRole('button', { name: 'Move up' }), 2));
      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
      const dto = mockOnSubmit.mock.calls[0][0];
      expect(dto.exercises.map((ex: { id?: string; name: string }) => [ex.id, ex.name])).toEqual([
        ['ex-1', 'Bench Press'],
        [undefined, 'Plank'],
        ['ex-2', 'Overhead Press'],
        ['ex-3', 'Squat'],
      ]);
    });

    const exerciseServerErrors = {
      name: 'Must be a string',
      'exercises.0.name': 'Bench Press is taken',
      'exercises.2.name': 'Squat is taken',
    };

    it('keeps each exercise error under its exercise on a move', async () => {
      const user = userEvent.setup();
      renderEdit({ serverFieldErrors: exerciseServerErrors });

      await user.click(nth(screen.getAllByRole('button', { name: 'Move down' }), 0));

      expect(exerciseNames()).toEqual(['Overhead Press', 'Bench Press', 'Squat']);
      expect(screen.getByDisplayValue('Bench Press').parentElement).toHaveTextContent('Bench Press is taken');
      expect(screen.getByDisplayValue('Squat').parentElement).toHaveTextContent('Squat is taken');
      expect(screen.getByDisplayValue('Overhead Press').parentElement).not.toHaveTextContent(/is taken/);
      expect(screen.getByText('Must be a string')).toBeInTheDocument();
    });

    it('drops the errors of a removed exercise and keeps the others under theirs', async () => {
      const user = userEvent.setup();
      renderEdit({ serverFieldErrors: exerciseServerErrors });

      await user.click(nth(screen.getAllByRole('button', { name: 'Remove exercise' }), 0));

      expect(exerciseNames()).toEqual(['Overhead Press', 'Squat']);
      expect(screen.queryByText('Bench Press is taken')).not.toBeInTheDocument();
      expect(screen.getByDisplayValue('Squat').parentElement).toHaveTextContent('Squat is taken');
      expect(screen.getByDisplayValue('Overhead Press').parentElement).not.toHaveTextContent(/is taken/);
    });

    it('locks the move controls while the list is saved', () => {
      renderEdit({ submitProgress: 'shown' });

      for (const button of screen.getAllByRole('button', { name: /Move (up|down)|Drag to reorder/ })) {
        expect(button).toBeDisabled();
      }
    });
  });

  describe('save in flight', () => {
    it('locks the fields and Cancel and shows the save progress', async () => {
      const user = userEvent.setup();
      render(
        <ConfirmDialogProvider>
          <WorkoutListForm {...defaultProps} submitProgress="shown" />
        </ConfirmDialogProvider>,
      );

      expect(screen.getByPlaceholderText(/Push Day/)).toBeDisabled();
      expect(screen.getByRole('button', { name: '+ Add Exercise' })).toBeDisabled();
      expect(screen.getByRole('button', { name: /Create List/ })).toHaveAttribute('data-progress', 'shown');

      await user.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(mockOnCancel).not.toHaveBeenCalled();
    });
  });
});
