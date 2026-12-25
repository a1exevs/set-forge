// The token pairs the interface draws, each with its WCAG 2 AA level: a pair drawn somewhere new joins the list.

import type { ContrastPair } from './contrast.ts';

const SURFACES = [
  '--color-bg-page',
  '--color-bg-surface',
  '--color-bg-raised',
  '--color-bg-control',
  '--color-bg-hover',
  '--color-bg-recessed',
];
const TEXT = ['--color-text-default', '--color-text-muted', '--color-text-subtle'];
const STATUS_TEXT = ['--color-text-primary', '--color-text-danger', '--color-text-success'];
// Status text stands on the page and on cards, not inside a field
const CARDS = ['--color-bg-page', '--color-bg-surface', '--color-bg-raised', '--color-bg-recessed'];
// A focus ring, a selected or a failed field's border against what is around it
const CONTROL_EDGES = ['--color-primary', '--color-border-danger'];

const on = (foregrounds: string[], backgrounds: string[], level: ContrastPair['level']): ContrastPair[] =>
  foregrounds.flatMap(foreground => backgrounds.map(background => ({ foreground, background, level })));

export const CONTRAST_PAIRS: ContrastPair[] = [
  ...on(TEXT, SURFACES, 4.5),
  ...on(STATUS_TEXT, CARDS, 4.5),
  // The selected option of a list under the pointer
  { foreground: '--color-text-primary', background: '--color-bg-hover', level: 4.5 },
  // A field's error inside a card of controls
  { foreground: '--color-text-danger', background: '--color-bg-control', level: 4.5 },
  { foreground: '--color-bg-page', background: '--color-primary', level: 4.5 },
  { foreground: '--color-on-danger', background: '--color-danger', level: 4.5 },
  // The same buttons under the pointer
  { foreground: '--color-bg-page', background: '--color-primary-hover', level: 4.5 },
  { foreground: '--color-on-danger', background: '--color-danger-hover', level: 4.5 },
  ...on(CONTROL_EDGES, SURFACES, 3),
  { foreground: '--color-success', background: '--color-bg-raised', level: 3 },
  // Every heat of the progress bar against its track
  ...on(
    ['--color-progress-from', '--color-progress-via', '--color-progress-to', '--color-progress-done'],
    ['--color-progress-track'],
    3,
  ),
  // The marks of a card: the current exercise in a word, the done one in a sign
  { foreground: '--color-on-heat', background: '--color-heat', level: 4.5 },
  { foreground: '--color-on-success', background: '--color-success', level: 3 },
  { foreground: '--color-success', background: '--color-bg-recessed', level: 3 },
  // The edge of the current card
  ...on(['--color-border-heat'], ['--color-bg-page', '--color-bg-raised'], 3),
];
