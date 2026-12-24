/** The public address of the site; the same variable the app takes at build (docker-compose.yml). */
export const SITE_ORIGIN = process.env.VITE_PUBLIC_ORIGIN || 'https://localhost';
