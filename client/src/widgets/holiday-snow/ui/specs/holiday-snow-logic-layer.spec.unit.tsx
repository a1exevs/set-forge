import { render } from '@testing-library/react';

import HolidaySnow from '../holiday-snow-logic-layer';

let mockPathname = '/';

jest.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }): string =>
    select({ location: { pathname: mockPathname } }),
}));

const IN_WINDOW = new Date(2026, 11, 20, 12, 0);
const OUTSIDE = new Date(2026, 11, 4, 12, 0);

const mockReducedMotion = (matches: boolean): void => {
  window.matchMedia = jest.fn((query: string) => ({
    matches,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
};

const snows = (signedIn: boolean, now: Date): boolean =>
  render(<HolidaySnow signedIn={signedIn} now={now} />).container.querySelector('[aria-hidden="true"]') !== null;

describe('HolidaySnow', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    mockPathname = '/';
    mockReducedMotion(false);
  });

  afterAll(() => {
    window.matchMedia = originalMatchMedia;
  });

  it.each(['/', '/history', '/profile', '/settings', '/create', '/edit/7', '/workout/7'])(
    'snows on %s during the window',
    (path: string) => {
      mockPathname = path;
      expect(snows(true, IN_WINDOW)).toBe(true);
    },
  );

  it.each(['/recap', '/login', '/register', '/privacy', '/terms'])('keeps %s free of snow', (path: string) => {
    mockPathname = path;
    expect(snows(true, IN_WINDOW)).toBe(false);
  });

  it('does not snow outside the window, signed out or under reduced motion', () => {
    expect(snows(true, OUTSIDE)).toBe(false);
    expect(snows(false, IN_WINDOW)).toBe(false);
    mockReducedMotion(true);
    expect(snows(true, IN_WINDOW)).toBe(false);
  });
});
