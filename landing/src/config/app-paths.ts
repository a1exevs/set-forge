/** The addresses of the app the page leads to: another build behind the same origin, so plain links, not routes. */
export const APP_PATHS = {
  home: '/lists',
  recap: '/recap',
  signIn: '/login',
  signUp: '/register',
  privacy: '/privacy',
  terms: '/terms',
} as const;

export const SOURCE_CODE_URL = 'https://github.com/a1exevs/set-forge';
