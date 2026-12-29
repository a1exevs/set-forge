import { act, renderHook } from '@testing-library/react';
import type { PointerEvent } from 'react';

import { useStrike } from '../use-strike';

const PRESS = { clientX: 40, clientY: 60 } as PointerEvent;

describe('useStrike', () => {
  const originalMatchMedia = window.matchMedia;
  let drawing: jest.SpyInstance;

  const askForReducedMotion = (matches: boolean): void => {
    window.matchMedia = jest.fn(() => ({
      matches,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;
  };

  beforeEach(() => {
    askForReducedMotion(false);
    // Sparks begin with a canvas to draw on; without a context the drawing ends there
    drawing = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    drawing.mockRestore();
  });

  it('throws sparks after a press of the pointer', () => {
    const { result } = renderHook(() => useStrike('ember'));
    act(() => {
      result.current.onPointerDown(PRESS);
      result.current.throwSparks();
    });

    expect(drawing).toHaveBeenCalledTimes(1);
  });

  it('throws none from the keyboard, which has no place', () => {
    const { result } = renderHook(() => useStrike('ember'));
    act(() => {
      result.current.onPointerDown(PRESS);
      result.current.onKeyDown();
      result.current.throwSparks();
    });

    expect(drawing).not.toHaveBeenCalled();
  });

  it('throws none under reduced motion', () => {
    askForReducedMotion(true);
    const { result } = renderHook(() => useStrike('ember'));
    act(() => {
      result.current.onPointerDown(PRESS);
      result.current.throwSparks();
    });

    expect(drawing).not.toHaveBeenCalled();
  });
});
