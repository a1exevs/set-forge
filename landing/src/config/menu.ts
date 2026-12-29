import type { SectionId } from './sections';

/** The sections the header leads to, in the order of the page. */
export const MENU = ['program', 'record', 'features', 'questions'] as const satisfies readonly SectionId[];
