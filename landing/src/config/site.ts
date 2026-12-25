/** The public address of the site; the same variable the app takes at build (docker-compose.yml). */
export const SITE_ORIGIN = process.env.VITE_PUBLIC_ORIGIN || 'https://localhost';

/** The pages of the site, each under its language: `/en`, `/ru/privacy`. */
export const SITE_PATHS = { home: '', privacy: '/privacy', terms: '/terms' } as const;

export type SitePath = (typeof SITE_PATHS)[keyof typeof SITE_PATHS];
