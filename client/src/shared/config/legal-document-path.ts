import type { Language } from '@set-forge/ui/lib';

/** The address of a legal document: a page of the public site, so a plain link and never a route of the app. */
export const legalDocumentPath = (document: 'privacy' | 'terms', language: Language): string =>
  `/${language}/${document}`;
