import {
  drawRecapPoster,
  layoutRecapPoster,
  type MeasureText,
  type PosterFont,
  type PosterLine,
  type PosterPalette,
  RECAP_POSTER,
  wrapText,
} from '../recap-poster';
import type { RecapSummary } from '../recap-summary';

// Every character is half the font size wide: close to a real sans-serif and easy to reason about
const measure: MeasureText = (text: string, font: PosterFont): number => text.length * font.size * 0.5;

const TEXTS = { brand: 'SET FORGE', footer: 'set-forge' };

const SUMMARY: RecapSummary = {
  heading: 'Forge 2026',
  rank: 'Master armourer',
  items: [
    { key: 'workouts', label: 'Workouts', value: '148' },
    { key: 'tonnage', label: 'Tonnage', value: '412 t' },
    { key: 'time', label: 'In the gym', value: '131 h' },
    { key: 'streak', label: 'Streak', value: '14 weeks' },
    { key: 'favourite', label: 'Favourite', value: 'Bench Press' },
    { key: 'growth', label: 'Growth', value: 'Barbell Squat +25 kg' },
  ],
};

const textsOf = (lines: PosterLine[]): string[] => lines.map((line: PosterLine) => line.text);

describe('layoutRecapPoster', () => {
  it('puts the heading, the rank and every item of the summary card on the poster', () => {
    const texts = textsOf(layoutRecapPoster(SUMMARY, TEXTS, measure).lines).join(' ');

    expect(texts).toContain(SUMMARY.heading);
    expect(texts).toContain(SUMMARY.rank);
    SUMMARY.items.forEach(item => {
      expect(texts).toContain(item.label);
      expect(texts).toContain(item.value);
    });
    expect(texts).toContain('SET FORGE');
  });

  it('draws only the items the summary has: a short year leaves the rest out', () => {
    const short: RecapSummary = { ...SUMMARY, items: SUMMARY.items.slice(0, 1) };
    const { lines } = layoutRecapPoster(short, TEXTS, measure);
    const labels = lines.filter(line => line.font.weight === 400 && line.text !== TEXTS.footer);

    expect(textsOf(labels)).toEqual(['Workouts']);
  });

  it('draws the item labels in the text colour: the muted tone falls below AA over the glow', () => {
    const labels = layoutRecapPoster(SUMMARY, TEXTS, measure).lines.filter(
      line => line.font.weight === 400 && line.text !== TEXTS.footer,
    );

    expect(textsOf(labels)).toEqual(SUMMARY.items.map(item => item.label));
    labels.forEach(line => expect(line.colour).toBe('text'));
  });

  it('keeps every line inside the 1080 × 1920 image and the items inside their panel', () => {
    const long: RecapSummary = {
      ...SUMMARY,
      items: SUMMARY.items.map(item => ({ ...item, value: `${item.value} with a very long tail of words` })),
    };
    const { lines, panel } = layoutRecapPoster(long, TEXTS, measure);

    lines.forEach(line => {
      const width = measure(line.text, line.font);
      const left = line.align === 'left' ? line.x : line.x - width;
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left + width).toBeLessThanOrEqual(RECAP_POSTER.width);
      expect(line.y).toBeLessThanOrEqual(RECAP_POSTER.height);
    });
    lines
      .filter(line => line.font.weight === 800 && line.colour === 'text' && line.y > panel.y)
      .forEach(line => expect(line.y).toBeLessThan(panel.y + panel.height));
  });
});

describe('wrapText', () => {
  const font: PosterFont = { size: 20, weight: 400 };

  it('keeps a line that fits as it is', () => {
    expect(wrapText('Bench Press', font, 200, 2, measure)).toEqual(['Bench Press']);
  });

  it('wraps onto two lines and ends the overflow with an ellipsis', () => {
    const lines = wrapText('Incline Dumbbell Bench Press with a Pause', font, 200, 2, measure);

    expect(lines).toHaveLength(2);
    expect(lines[1]?.endsWith('…')).toBe(true);
    lines.forEach(line => expect(measure(line, font)).toBeLessThanOrEqual(200));
  });

  it('cuts a single word wider than the line', () => {
    const [line] = wrapText('Supercalifragilisticexpialidocious', font, 100, 2, measure);

    expect(line?.endsWith('…')).toBe(true);
    expect(measure(line ?? '', font)).toBeLessThanOrEqual(100);
  });
});

describe('drawRecapPoster', () => {
  it('paints every laid-out line', () => {
    const written: string[] = [];
    const gradient = { addColorStop: jest.fn() };
    const context = {
      fillRect: jest.fn(),
      createRadialGradient: jest.fn(() => gradient),
      createLinearGradient: jest.fn(() => gradient),
      beginPath: jest.fn(),
      roundRect: jest.fn(),
      fill: jest.fn(),
      stroke: jest.fn(),
      fillText: jest.fn((text: string): void => {
        written.push(text);
      }),
    } as unknown as CanvasRenderingContext2D;
    const palette: PosterPalette = {
      bg: '#000',
      text: '#fff',
      muted: '#999',
      heat: '#fc6',
      ember: '#f71',
      coal: '#333',
      coalEdge: '#555',
      glow: 'red',
      frostGlow: 'blue',
      fontFamily: 'sans-serif',
    };
    const layout = layoutRecapPoster(SUMMARY, TEXTS, measure);

    drawRecapPoster(context, layout, palette);

    expect(written).toEqual(textsOf(layout.lines));
  });
});
