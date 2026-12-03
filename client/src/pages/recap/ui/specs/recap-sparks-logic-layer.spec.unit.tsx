import { render } from '@testing-library/react';

import RecapSparks from '../recap-sparks-logic-layer';

const mockReducedMotion = { value: false };

jest.mock('@shared/lib', () => ({
  ...jest.requireActual('@shared/lib'),
  usePrefersReducedMotion: (): boolean => mockReducedMotion.value,
}));

describe('RecapSparks', () => {
  const context = {
    setTransform: jest.fn(),
    clearRect: jest.fn(),
    beginPath: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    fillStyle: '',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(context as unknown as CanvasRenderingContext2D);
    jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('animates the sparks and stops on unmount', () => {
    mockReducedMotion.value = false;
    const { unmount } = render(<RecapSparks />);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);

    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(1);
  });

  it('draws one still frame under reduced motion', () => {
    mockReducedMotion.value = true;
    render(<RecapSparks />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(context.clearRect).toHaveBeenCalledTimes(1);
  });
});
