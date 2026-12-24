import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { t, tRu } from 'tests/common/translate';

import type { WorkoutSessionExercise } from '../../workout-session-exercise';
import WorkoutRecord from '../workout-record';

const EXERCISE: WorkoutSessionExercise = {
  id: 'sx-1',
  sourceExerciseId: 'ex-1',
  name: 'Bench Press',
  muscleGroup: 'chest',
  weight: 62.5,
  reps: 10,
  sets: 3,
  completedSets: 2,
};

const PROPS = { title: 'Push Day', dateText: 'Jun 3', summaryText: '48 min', exercises: [EXERCISE] };

describe('WorkoutRecord', () => {
  it('keeps the exercises out of a closed record and asks to open it', async () => {
    const onToggle = jest.fn();
    render(<WorkoutRecord t={t} language="en" {...PROPS} isOpen={false} onToggle={onToggle} />);

    expect(screen.queryByText('Bench Press')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { expanded: false }));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('shows the exercises of an open record in the language of the reader', () => {
    render(<WorkoutRecord t={tRu} language="ru" {...PROPS} isOpen onToggle={jest.fn()} />);

    expect(screen.getByRole('button', { expanded: true })).toBeInTheDocument();
    expect(screen.getByText('Грудь')).toBeInTheDocument();
    expect(screen.getByText('62,5 кг × 10 повторов')).toBeInTheDocument();
    expect(screen.getByText('2/3')).toBeInTheDocument();
  });
});
