import localFont from 'next/font/local';

// Two files per family, so a page loads the Cyrillic one only when it has such letters; the metrics of the fallback
// stand on the second file, the last one where the family is read.

const flexLatin = localFont({
  src: './roboto-flex-latin-wdth-normal.woff2',
  variable: '--flex-latin',
  weight: '100 1000',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-stretch', value: '25% 151%' },
    {
      prop: 'unicode-range',
      value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2212',
    },
  ],
});

const flexCyrillic = localFont({
  src: './roboto-flex-cyrillic-wdth-normal.woff2',
  variable: '--flex-cyrillic',
  weight: '100 1000',
  preload: false,
  declarations: [
    { prop: 'font-stretch', value: '25% 151%' },
    { prop: 'unicode-range', value: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' },
  ],
});

const onestLatin = localFont({
  src: './onest-latin-wght-normal.woff2',
  variable: '--onest-latin',
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2212',
    },
  ],
});

const onestCyrillic = localFont({
  src: './onest-cyrillic-wght-normal.woff2',
  variable: '--onest-cyrillic',
  weight: '100 900',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' }],
});

/** The custom properties of the page's fonts, read in `globals.css` and `display.module.css`. */
export const FONT_VARIABLES = [flexLatin, flexCyrillic, onestLatin, onestCyrillic]
  .map(({ variable }) => variable)
  .join(' ');
