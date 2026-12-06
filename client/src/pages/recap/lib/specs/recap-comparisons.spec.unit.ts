import { compareWith } from '../recap-comparisons';

describe('compareWith', () => {
  it('draws a share of one icon below one unit', () => {
    expect(compareWith(30, 200, 10)).toEqual({ ratio: 0.15, icons: [0.15], overflow: 0 });
  });

  it('draws whole icons and a share of the last one', () => {
    expect(compareWith(250, 100, 10)).toEqual({ ratio: 2.5, icons: [1, 1, 0.5], overflow: 0 });
  });

  it('draws exactly the whole icons when the figure is a multiple of the unit', () => {
    expect(compareWith(200, 100, 10).icons).toEqual([1, 1]);
  });

  it('keeps to the icon limit and counts the rest as the text rounds the figure', () => {
    expect(compareWith(1_450, 100, 10)).toEqual({
      ratio: 14.5,
      icons: Array.from({ length: 10 }, () => 1),
      overflow: 5,
    });
    // 87.6 screenings: the text says 88, so the picture is 60 reels and +28
    expect(compareWith(9_023, 103, 60).overflow).toBe(28);
    expect(compareWith(1_440, 100, 10).overflow).toBe(4);
  });

  it('has nothing to draw for nothing', () => {
    expect(compareWith(0, 100, 10)).toEqual({ ratio: 0, icons: [], overflow: 0 });
  });
});
