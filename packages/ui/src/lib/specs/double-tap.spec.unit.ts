import { isDoubleTap } from '../double-tap';

describe('isDoubleTap', () => {
  it('pairs two quick taps only', () => {
    expect(isDoubleTap(1000, 1200)).toBe(true);
    expect(isDoubleTap(1000, 1300)).toBe(false);
    expect(isDoubleTap(1000, 1000)).toBe(false);
    expect(isDoubleTap(undefined, 1000)).toBe(false);
  });
});
