import type { Language } from '@shared/lib';

import { roundForDisplay } from './recap-format';

/** The weight that the tonnage is measured in: one its readers know, by the interface language. */
export const RECAP_TONNAGE_UNIT_KILOGRAMS: Record<Language, number> = { ru: 202_000, en: 150_000 };

/** The film that the time in the gym is measured in: one its readers know, by the interface language. */
export const RECAP_FILM_MINUTES: Record<Language, number> = { ru: 184, en: 103 };

/** What the tonnage icons draw: the unit of `RECAP_TONNAGE_UNIT_KILOGRAMS`. */
export const RECAP_TONNAGE_ICON: Record<Language, 'bell' | 'whale'> = { ru: 'bell', en: 'whale' };

export const RECAP_MAX_TONNAGE_ICONS = 10;
export const RECAP_MAX_FILM_REELS = 60;

export type RecapComparison = {
  /** How many of the unit fit into the figure. */
  ratio: number;
  /** The fill of each icon drawn: 1 for a whole one, a share for the last one. */
  icons: number[];
  /** Units left over past the icons, rounded as the figure in the text is, so the two never disagree. */
  overflow: number;
};

/** How many units fit into a figure, drawn as at most `maxIcons` icons and the rest as an overflow. */
export function compareWith(value: number, unit: number, maxIcons: number): RecapComparison {
  const ratio = unit > 0 ? Math.max(0, value) / unit : 0;
  const whole = Math.floor(ratio);
  if (whole >= maxIcons) {
    return { ratio, icons: Array.from({ length: maxIcons }, () => 1), overflow: roundForDisplay(ratio) - maxIcons };
  }
  const share = ratio - whole;
  const icons = Array.from({ length: whole }, () => 1);
  return { ratio, icons: share > 0 ? [...icons, share] : icons, overflow: 0 };
}
