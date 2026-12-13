import { act, renderHook } from '@testing-library/react';

import { useCountUp } from '../use-count-up';

describe('useCountUp', () => {
  const originalMatchMedia = window.matchMedia;
  const originalRequest = window.requestAnimationFrame;
  const originalCancel = window.cancelAnimationFrame;
  let frames: Map<number, FrameRequestCallback>;
  let nextId: number;

  const mockReducedMotion = (matches: boolean): void => {
    window.matchMedia = jest.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;
  };

  // Runs the frames waiting now with the given timestamp, as the browser would on its next paint
  const paint = (now: number): void => {
    const waiting = [...frames.values()];
    frames.clear();
    act(() => waiting.forEach((callback: FrameRequestCallback) => callback(now)));
  };

  beforeEach(() => {
    frames = new Map();
    nextId = 0;
    window.requestAnimationFrame = jest.fn((callback: FrameRequestCallback): number => {
      nextId += 1;
      frames.set(nextId, callback);
      return nextId;
    });
    window.cancelAnimationFrame = jest.fn((id: number): void => {
      frames.delete(id);
    });
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    window.requestAnimationFrame = originalRequest;
    window.cancelAnimationFrame = originalCancel;
  });

  it('grows from zero to the target over the duration', () => {
    mockReducedMotion(false);
    const { result } = renderHook(() => useCountUp(100, 1000));
    expect(result.current).toBe(0);

    paint(0);
    paint(500);
    expect(result.current).toBeGreaterThan(50);
    expect(result.current).toBeLessThan(100);

    paint(1000);
    expect(result.current).toBe(100);
    expect(frames.size).toBe(0);
  });

  it('is the target at once under reduced motion', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useCountUp(148));

    expect(result.current).toBe(148);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('stops asking for frames on unmount', () => {
    mockReducedMotion(false);
    const { unmount } = renderHook(() => useCountUp(100, 1000));
    paint(0);

    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });
});
