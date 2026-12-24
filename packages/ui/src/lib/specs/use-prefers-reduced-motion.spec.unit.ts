import { act, renderHook } from '@testing-library/react';

import { usePrefersReducedMotion } from '../use-prefers-reduced-motion';

type Listener = (event: MediaQueryListEvent) => void;

describe('usePrefersReducedMotion', () => {
  const originalMatchMedia = window.matchMedia;
  let listener: Listener | null = null;

  const mockMatchMedia = (matches: boolean): void => {
    window.matchMedia = jest.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: (_: string, next: Listener): void => {
        listener = next;
      },
      removeEventListener: (): void => {
        listener = null;
      },
    })) as unknown as typeof window.matchMedia;
  };

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    listener = null;
  });

  it('is false where the device does not ask for it', () => {
    mockMatchMedia(false);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });

  it('is true where the device asks for reduced motion', () => {
    mockMatchMedia(true);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(true);
  });

  it('follows the setting when it changes and stops listening on unmount', () => {
    mockMatchMedia(false);
    const { result, unmount } = renderHook(() => usePrefersReducedMotion());

    act(() => listener?.({ matches: true } as MediaQueryListEvent));
    expect(result.current).toBe(true);

    unmount();
    expect(listener).toBeNull();
  });

  it('is false where matchMedia does not exist', () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });
});
