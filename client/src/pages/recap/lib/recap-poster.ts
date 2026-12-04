import type { RecapSummary, RecapSummaryItem } from './recap-summary';

// The poster repeats the summary card's look (`ui/recap-summary-slide.tsx`): a change of the card is a change here

/** The share image: 9:16 at the size social apps keep without scaling down. */
export const RECAP_POSTER = { width: 1080, height: 1920 } as const;

const PAD = 96;
const PANEL = { top: 720, padding: 64, gap: 48, radius: 48, rowGap: 64 } as const;
const MAX_VALUE_LINES = 2;
const ELLIPSIS = '…';

type PosterColour = 'text' | 'muted' | 'heat' | 'rank';

export type PosterFont = { size: number; weight: number };

export type PosterLine = {
  text: string;
  x: number;
  y: number;
  font: PosterFont;
  colour: PosterColour;
  align: 'left' | 'right';
};

export type PosterLayout = {
  lines: PosterLine[];
  panel: { x: number; y: number; width: number; height: number; radius: number };
};

/** The texts of the poster that the summary does not hold. */
export type PosterTexts = { brand: string; footer: string };

/** The app's name on the poster: the brand, never a link (A-1 of #174). */
export const RECAP_POSTER_TEXTS: PosterTexts = { brand: 'SET FORGE', footer: 'set-forge' };

/** The name of the saved poster file. */
export const recapPosterFileName = (year: number): string => `set-forge-recap-${year}.png`;

/** The width of `text` drawn in `font`: the canvas measures it, a test fakes it. */
export type MeasureText = (text: string, font: PosterFont) => number;

const BRAND: PosterFont = { size: 36, weight: 800 };
const HEADING: PosterFont = { size: 112, weight: 900 };
const RANK: PosterFont = { size: 76, weight: 900 };
const LABEL: PosterFont = { size: 32, weight: 400 };
const VALUE: PosterFont = { size: 48, weight: 800 };
const FOOTER: PosterFont = { size: 30, weight: 400 };
const LINE_HEIGHT = 1.2;

/** Words into at most `maxLines` lines of `width`; text that does not fit ends with an ellipsis. */
export function wrapText(
  text: string,
  font: PosterFont,
  width: number,
  maxLines: number,
  measure: MeasureText,
): string[] {
  const fits = (line: string): boolean => measure(line, font) <= width;
  const cut = (line: string): string => {
    let kept = line;
    while (kept && !fits(`${kept}${ELLIPSIS}`)) {
      kept = kept.slice(0, -1).trimEnd();
    }
    return `${kept}${ELLIPSIS}`;
  };

  const lines: string[] = [];
  let current = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || fits(candidate)) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }

  const kept = lines.slice(0, maxLines).map((line: string) => (fits(line) ? line : cut(line)));
  const last = kept[kept.length - 1];
  if (lines.length > maxLines && last !== undefined && !last.endsWith(ELLIPSIS)) {
    kept[kept.length - 1] = cut(last);
  }
  return kept;
}

const lineHeight = (font: PosterFont): number => Math.round(font.size * LINE_HEIGHT);

/** Where every string of the poster goes, from the same summary the card shows. */
export function layoutRecapPoster(summary: RecapSummary, texts: PosterTexts, measure: MeasureText): PosterLayout {
  const lines: PosterLine[] = [];
  const contentWidth = RECAP_POSTER.width - PAD * 2;

  lines.push({ text: texts.brand, x: PAD, y: 180, font: BRAND, colour: 'heat', align: 'left' });
  let y = 420;
  for (const text of wrapText(summary.heading, HEADING, contentWidth, MAX_VALUE_LINES, measure)) {
    lines.push({ text, x: PAD, y, font: HEADING, colour: 'text', align: 'left' });
    y += lineHeight(HEADING);
  }
  y += 24;
  for (const text of wrapText(summary.rank, RANK, contentWidth, MAX_VALUE_LINES, measure)) {
    lines.push({ text, x: PAD, y, font: RANK, colour: 'rank', align: 'left' });
    y += lineHeight(RANK);
  }

  const panelTop = Math.max(PANEL.top, y + 40);
  const inner = contentWidth - PANEL.padding * 2;
  const columnWidth = (inner - PANEL.gap) / 2;
  let rowTop = panelTop + PANEL.padding + LABEL.size;
  for (let index = 0; index < summary.items.length; index += 2) {
    const row = summary.items.slice(index, index + 2);
    const heights = row.map((item: RecapSummaryItem, column: number) => {
      const x = PAD + PANEL.padding + column * (columnWidth + PANEL.gap);
      lines.push({ text: item.label, x, y: rowTop, font: LABEL, colour: 'muted', align: 'left' });
      let valueY = rowTop + 24 + VALUE.size;
      const values = wrapText(item.value, VALUE, columnWidth, MAX_VALUE_LINES, measure);
      for (const text of values) {
        lines.push({ text, x, y: valueY, font: VALUE, colour: 'text', align: 'left' });
        valueY += lineHeight(VALUE);
      }
      return 24 + values.length * lineHeight(VALUE);
    });
    rowTop += Math.max(...heights) + PANEL.rowGap + LABEL.size;
  }
  const panelBottom = rowTop - LABEL.size - PANEL.rowGap + PANEL.padding;

  lines.push({
    text: texts.footer,
    x: RECAP_POSTER.width - PAD,
    y: RECAP_POSTER.height - 120,
    font: FOOTER,
    colour: 'muted',
    align: 'right',
  });

  return {
    lines,
    panel: {
      x: PAD,
      y: panelTop,
      width: contentWidth,
      height: panelBottom - panelTop,
      radius: PANEL.radius,
    },
  };
}

/** The colours of the poster: the `--recap-*` tokens of the theme the user sees. */
export type PosterPalette = {
  bg: string;
  text: string;
  muted: string;
  heat: string;
  ember: string;
  coal: string;
  coalEdge: string;
  glow: string;
  frostGlow: string;
  fontFamily: string;
};

const fontOf = (font: PosterFont, family: string): string => `${font.weight} ${font.size}px ${family}`;

/** Paints a laid-out poster: the card's glow background, the panel and every line. */
export function drawRecapPoster(context: CanvasRenderingContext2D, layout: PosterLayout, palette: PosterPalette): void {
  const { width, height } = RECAP_POSTER;
  context.fillStyle = palette.bg;
  context.fillRect(0, 0, width, height);

  const ember = context.createRadialGradient(0, height, 0, 0, height, height * 0.7);
  ember.addColorStop(0, palette.glow);
  ember.addColorStop(1, 'transparent');
  context.fillStyle = ember;
  context.fillRect(0, 0, width, height);
  const frost = context.createRadialGradient(width, 0, 0, width, 0, height * 0.55);
  frost.addColorStop(0, palette.frostGlow);
  frost.addColorStop(1, 'transparent');
  context.fillStyle = frost;
  context.fillRect(0, 0, width, height);

  const { panel } = layout;
  context.beginPath();
  context.roundRect(panel.x, panel.y, panel.width, panel.height, panel.radius);
  context.fillStyle = palette.coal;
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = palette.coalEdge;
  context.stroke();

  context.textBaseline = 'alphabetic';
  for (const line of layout.lines) {
    context.font = fontOf(line.font, palette.fontFamily);
    context.textAlign = line.align;
    if (line.colour === 'rank') {
      const gradient = context.createLinearGradient(0, line.y - line.font.size, 0, line.y);
      gradient.addColorStop(0, palette.heat);
      gradient.addColorStop(1, palette.ember);
      context.fillStyle = gradient;
    } else {
      context.fillStyle = palette[line.colour];
    }
    context.fillText(line.text, line.x, line.y);
  }
}

const token = (style: CSSStyleDeclaration, name: string, fallback: string): string =>
  style.getPropertyValue(name).trim() || fallback;

/** The palette of the poster from the tokens and the font in force on `element`. */
function readPosterPalette(element: Element): PosterPalette {
  const style = getComputedStyle(element);
  return {
    bg: token(style, '--recap-surface', '#1d1619'),
    text: token(style, '--recap-text', '#f4efe8'),
    muted: token(style, '--recap-muted', '#a89ca3'),
    heat: token(style, '--recap-heat', '#ffc06b'),
    ember: token(style, '--recap-ember', '#ff7a1a'),
    coal: token(style, '--recap-coal', '#3b3036'),
    coalEdge: token(style, '--recap-coal-edge', '#5a4850'),
    glow: token(style, '--recap-glow', 'rgb(255 122 26 / 38%)'),
    frostGlow: token(style, '--recap-note-bg', 'rgb(124 196 255 / 8%)'),
    fontFamily: style.fontFamily || 'sans-serif',
  };
}

/** The poster of a summary as a PNG, drawn in the palette of `element`; nothing leaves the device. */
export async function renderRecapPoster(summary: RecapSummary, texts: PosterTexts, element: Element): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = RECAP_POSTER.width;
  canvas.height = RECAP_POSTER.height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is not available');
  }
  const palette = readPosterPalette(element);
  // Fonts load lazily: the canvas would fall back to a default one if they are not ready yet
  await document.fonts?.ready;
  const measure: MeasureText = (text: string, font: PosterFont): number => {
    context.font = fontOf(font, palette.fontFamily);
    return context.measureText(text).width;
  };
  drawRecapPoster(context, layoutRecapPoster(summary, texts, measure), palette);
  return new Promise((resolve: (blob: Blob) => void, reject: (error: Error) => void): void => {
    canvas.toBlob((blob: Blob | null): void => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('The poster could not be encoded'));
      }
    }, 'image/png');
  });
}
