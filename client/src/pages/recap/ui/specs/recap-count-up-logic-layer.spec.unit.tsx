import { render, screen } from '@testing-library/react';

import RecapCountUp from '../recap-count-up-logic-layer';

describe('RecapCountUp', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('gives a screen reader only the final value while the digits count', () => {
    render(<RecapCountUp value={148} format={(value: number): string => `${Math.round(value)} workouts`} />);

    expect(screen.getByText('148 workouts')).toBeInTheDocument();
    expect(screen.getByText('0 workouts')).toHaveAttribute('aria-hidden', 'true');
  });

  it('draws the final value at once under reduced motion', () => {
    window.matchMedia = jest.fn((query: string) => ({
      matches: true,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;

    render(<RecapCountUp value={148} format={(value: number): string => String(Math.round(value))} />);

    expect(screen.getAllByText('148')).toHaveLength(2);
  });
});
