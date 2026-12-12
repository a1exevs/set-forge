import { parseHexColor, sparkFill, spawnSpark, stepSpark } from '../recap-sparks';

const half = (): number => 0.5;

describe('recap sparks', () => {
  it('spawns anywhere on the first frame and at the bottom edge later', () => {
    expect(spawnSpark(100, 200, true, half).y).toBe(100);
    expect(spawnSpark(100, 200, false, half).y).toBe(204);
  });

  it('rises every frame and is replaced once it leaves the top', () => {
    const spark = spawnSpark(100, 200, true, half);
    expect(stepSpark(spark, 100, 200, half).y).toBeLessThan(spark.y);

    const leaving = { ...spark, y: -5.9 };
    expect(stepSpark(leaving, 100, 200, half).y).toBe(204);
  });

  it('reads the hex colours of the theme tokens', () => {
    expect(parseHexColor(' #ff7a1a ')).toEqual([255, 122, 26]);
    expect(parseHexColor('rgb(1 2 3)')).toBeNull();
  });

  it('cools from hot to cool and glows brightest midway', () => {
    expect(sparkFill([255, 0, 0], [0, 0, 255], 0)).toBe('rgba(255, 0, 0, 0.50)');
    expect(sparkFill([255, 0, 0], [0, 0, 255], 0.5)).toBe('rgba(128, 0, 128, 0.75)');
    expect(sparkFill([255, 0, 0], [0, 0, 255], 1)).toBe('rgba(0, 0, 255, 0.50)');
  });
});
