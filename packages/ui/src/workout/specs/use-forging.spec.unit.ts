import { act, renderHook } from '@testing-library/react';

import type { ForgedStage } from '../forged-items';
import { useForging } from '../use-forging';

const strikeMock = jest.fn();

jest.mock('../../lib/sparks', () => ({
  strike: (...args: unknown[]): void => strikeMock(...args),
}));

describe('useForging', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    strikeMock.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  const forge = (stage: ForgedStage, isAtOnce = false): (() => ReturnType<typeof useForging>) => {
    const { result } = renderHook(() => {
      const forging = useForging(stage, isAtOnce);
      forging.itemRef.current ??= document.createElement('div');
      forging.stampRef.current ??= document.createElement('div');
      return forging;
    });
    return () => result.current;
  };
  const strikeOnce = (): void => act((): void => jest.advanceTimersToNextTimer());

  it.each([
    ['ingot', ['forged']],
    ['unfinished', ['rough', 'forged']],
    ['finished', ['rough', 'closer', 'forged', 'stamped']],
  ] as const)('%s: strikes with sparks up to its stage', (stage, steps) => {
    const forging = forge(stage);
    expect(forging()).toMatchObject({ step: 'ingot', isOver: false });

    steps.forEach((step, index) => {
      strikeMock.mockClear();
      strikeOnce();
      expect(forging()).toMatchObject({ step, isOver: index === steps.length - 1 });
      expect(strikeMock).toHaveBeenCalled();
    });
    expect(jest.getTimerCount()).toBe(0);
  });

  it('shows the result at once when asked, without a strike', () => {
    expect(forge('finished', true)()).toMatchObject({ step: 'done', isOver: true });

    const forging = forge('finished');
    act((): void => forging().finish());
    expect(forging()).toMatchObject({ step: 'done', isOver: true });
    act((): void => jest.runAllTimers());
    expect(strikeMock).not.toHaveBeenCalled();
  });

  it('shows the result at once under reduced motion, without a strike', () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;

    expect(forge('finished')()).toMatchObject({ step: 'done', isOver: true });
    act((): void => jest.runAllTimers());
    expect(strikeMock).not.toHaveBeenCalled();
    window.matchMedia = matchMedia;
  });
});
