import { type Feature, FEATURES } from './features';

export type SectionId = 'program' | 'training' | 'record' | 'features' | 'questions' | 'stamp' | 'hood';

type SectionPlace = {
  id: SectionId;
  /** Shown once this feature is in the product. */
  feature?: Feature;
};

/** The sections after the opening one, in the order metal goes through a forge; the page ends on the way in. */
const SECTIONS: SectionPlace[] = [
  { id: 'program' },
  { id: 'training' },
  { id: 'record' },
  { id: 'features' },
  { id: 'hood' },
  { id: 'questions' },
  { id: 'stamp' },
];

/** The sections whose features the product has. */
export const shownSections = (sections = SECTIONS, features: Record<Feature, boolean> = FEATURES): SectionId[] =>
  sections.filter(({ feature }) => feature === undefined || features[feature]).map(({ id }) => id);
