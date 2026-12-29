// The token pairs the interface draws, each with its WCAG 2 AA level: a pair drawn somewhere new joins the list.

import type { ContrastPair } from './contrast.ts';

const SURFACES = [
  '--color-bg-page',
  '--color-bg-surface',
  '--color-bg-raised',
  '--color-bg-inset',
  '--color-bg-control',
  '--color-bg-hover',
  '--color-bg-recessed',
];
const TEXT = ['--color-text-default', '--color-text-muted', '--color-text-subtle'];
const STATUS_TEXT = ['--color-text-primary', '--color-text-danger', '--color-text-success'];
// Status text stands on the page, on cards and in a recess of a card, not on a control
const CARDS = ['--color-bg-page', '--color-bg-surface', '--color-bg-raised', '--color-bg-inset', '--color-bg-recessed'];
// A focus ring, a selected or a failed field's border against what is around it
const CONTROL_EDGES = ['--color-border-primary', '--color-border-danger'];

const on = (foregrounds: string[], backgrounds: string[], level: ContrastPair['level']): ContrastPair[] =>
  foregrounds.flatMap(foreground => backgrounds.map(background => ({ foreground, background, level })));

export const CONTRAST_PAIRS: ContrastPair[] = [
  ...on(TEXT, SURFACES, 4.5),
  ...on(STATUS_TEXT, CARDS, 4.5),
  // The selected option of a list under the pointer
  { foreground: '--color-text-primary', background: '--color-bg-hover', level: 4.5 },
  // A field's error inside a card of controls
  { foreground: '--color-text-danger', background: '--color-bg-control', level: 4.5 },
  { foreground: '--color-text-on-primary', background: '--color-bg-primary', level: 4.5 },
  { foreground: '--color-text-on-danger', background: '--color-bg-danger', level: 4.5 },
  // The same buttons under the pointer
  { foreground: '--color-text-on-primary', background: '--color-bg-primary-hover', level: 4.5 },
  { foreground: '--color-text-on-danger', background: '--color-bg-danger-hover', level: 4.5 },
  ...on(CONTROL_EDGES, SURFACES, 3),
  // Every heat of the progress bar against its track
  ...on(
    ['--color-bg-progress-from', '--color-bg-progress-via', '--color-bg-progress-to', '--color-bg-progress-done'],
    ['--color-bg-progress-track'],
    3,
  ),
  // The marks of a card: the current exercise in a word, the done one in a sign
  { foreground: '--color-text-on-heat', background: '--color-bg-heat', level: 4.5 },
  { foreground: '--color-text-on-success', background: '--color-bg-success', level: 3 },
  { foreground: '--color-bg-success', background: '--color-bg-recessed', level: 3 },
  // The edge of the current card
  ...on(['--color-border-heat'], ['--color-bg-page', '--color-bg-raised'], 3),
  { foreground: '--color-border-success', background: '--color-bg-raised', level: 3 },
];

/** The colors no pair needs, each with its reason; any other `--color-*` token stands in a pair. */
export const COLORS_WITHOUT_PAIR: Record<string, string> = {
  '--color-border-default':
    'parts cards, which read without it; the resting edge of a field too, under 3:1 — a known gap',
  '--color-border-hover': 'the same edge, highlighted',
  '--color-bg-primary-subtle': 'translucent: axe measures its text on a plain card',
  '--color-border-primary-subtle': 'the glow of a focused field, next to its primary border',
  '--color-bg-skeleton': 'a placeholder with nothing to read',
  '--color-border-warning': 'the edge of a toast, whose text says the same',
};
