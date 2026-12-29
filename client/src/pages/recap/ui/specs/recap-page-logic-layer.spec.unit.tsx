import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { YearRecap } from '@entities/workout-session';

import RecapPageLogicLayer from '../recap-page-logic-layer';

const mockRouter = {
  history: { canGoBack: jest.fn<boolean, []>(), back: jest.fn() },
  navigate: jest.fn(),
};

// The sparks draw on a canvas, which jsdom has not; their own spec covers them
jest.mock('../recap-sparks-logic-layer', () => (): null => null);

jest.mock('@tanstack/react-router', () => ({
  useRouter: (): typeof mockRouter => mockRouter,
}));

const STARTER: YearRecap = { year: 2026, version: 'starter', workouts: 2, details: null };
const NONE: YearRecap = { year: 2026, version: 'none', workouts: 0, details: null };
const FULL: YearRecap = {
  year: 2026,
  version: 'full',
  workouts: 4,
  details: {
    weeks: { active: 2, total: 49, activeWeekIndexes: [47, 48] },
    tonnage: null,
    minutes: 240,
    favourite: null,
    muscles: null,
    progress: null,
    chronotype: {
      persona: 'evening',
      peakHour: 19,
      favouriteWeekday: 3,
      earliest: { date: '2026-11-26', hour: 18, minute: 5 },
      startsByHour: [],
    },
    streak: { weeks: 2, from: '2026-11-23', to: '2026-12-06' },
    rank: { current: null, next: 'apprentice', workoutsToNext: 6 },
  },
};

describe('RecapPageLogicLayer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('says the recap is not available outside its window', () => {
    render(<RecapPageLogicLayer year={null} recap={null} isLoading={false} isError={false} />);
    expect(screen.getByText('The recap is still in the forge')).toBeInTheDocument();
  });

  it('says there is nothing to sum up for a year without workouts', () => {
    render(<RecapPageLogicLayer year={2026} recap={NONE} isLoading={false} isError={false} />);
    expect(screen.getByText('Nothing to sum up yet')).toBeInTheDocument();
  });

  it('shows the error of a failed request', () => {
    render(<RecapPageLogicLayer year={2026} recap={null} isLoading={false} isError />);
    expect(screen.getByText('Could not load your recap')).toBeInTheDocument();
  });

  it('plays the starter version: the cover, then the workouts', async () => {
    render(<RecapPageLogicLayer year={2026} recap={STARTER} isLoading={false} isError={false} />);
    expect(screen.getByText('Your year at the forge')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('You lit the forge')).toBeInTheDocument();
    expect(screen.getByText('workouts')).toBeInTheDocument();
    expect(screen.getByText('Slide 2 of 2', { selector: 'p' })).toBeInTheDocument();
  });

  it('plays the full version from the cover to the summary card, skipping the slides without data', async () => {
    render(<RecapPageLogicLayer year={2026} recap={FULL} isLoading={false} isError={false} />);
    expect(screen.getByText('Slide 1 of 7', { selector: 'p' })).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('In the forge this year')).toBeInTheDocument();
    expect(screen.getByText('The fire burned 2 weeks out of 49')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('You spent in the gym')).toBeInTheDocument();
    expect(screen.getByText('Enough to watch Home Alone 2.3 times. But you chose iron')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Evening smith')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Longest streak')).toBeInTheDocument();
    expect(screen.getByText('in a row, from November 23 to December 6')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('The forge is waiting for your first rank')).toBeInTheDocument();
    expect(screen.getByText('6 workouts left to Apprentice')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Forge 2026')).toBeInTheDocument();
    expect(screen.getByText('6 workouts to Apprentice')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Share' })).not.toBeInTheDocument();
    expect(screen.getByText('4 h')).toBeInTheDocument();
    expect(screen.queryByText('Tonnage')).not.toBeInTheDocument();
  });

  it('steps back in history on close', async () => {
    mockRouter.history.canGoBack.mockReturnValue(true);
    render(<RecapPageLogicLayer year={2026} recap={STARTER} isLoading={false} isError={false} />);

    await userEvent.click(screen.getByRole('button', { name: 'Close the recap' }));
    expect(mockRouter.history.back).toHaveBeenCalledTimes(1);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('goes Home on close when opened by a direct link', async () => {
    mockRouter.history.canGoBack.mockReturnValue(false);
    render(<RecapPageLogicLayer year={null} recap={null} isLoading={false} isError={false} />);

    await userEvent.click(screen.getByRole('button', { name: 'Close the recap' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith({ to: '/lists' });
  });

  it('closes every screen with Escape, once', async () => {
    mockRouter.history.canGoBack.mockReturnValue(true);
    const { unmount } = render(<RecapPageLogicLayer year={null} recap={null} isLoading={false} isError={false} />);
    await userEvent.keyboard('{Escape}');
    expect(mockRouter.history.back).toHaveBeenCalledTimes(1);
    unmount();

    render(<RecapPageLogicLayer year={2026} recap={STARTER} isLoading={false} isError={false} />);
    await userEvent.keyboard('{Escape}');
    expect(mockRouter.history.back).toHaveBeenCalledTimes(2);
  });
});
