// The required versions of the legal documents ship with the release, together with their text and effective date;
// raised by one when the visible text changes (session/version-follows-text) — `npm run lint:documents` checks it.
// Keep this module free of imports: the check also loads it from the last release tag.

export const TERMS_VERSION = 1;
export const PRIVACY_VERSION = 2;

/** A lower accepted version is pending (session/pending-derived). */
export const DocumentVersions = {
  terms(): number {
    return TERMS_VERSION;
  },
  privacy(): number {
    return PRIVACY_VERSION;
  },
};
