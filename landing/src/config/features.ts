/**
 * What the product is planned to have and does not have yet. A part of the page about it asks for its flag, so it is
 * neither in the HTML nor in the scripts until the feature ships; the flag is read at build.
 */
export const FEATURES = {
  exerciseTypes: false,
  effortRating: false,
  progressHistory: false,
};

export type Feature = keyof typeof FEATURES;
