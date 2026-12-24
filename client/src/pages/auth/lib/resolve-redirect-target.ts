import { HOME_PATH } from '@shared/config';

/**
 * Where to go after signing in: the `redirect` search param when it is an in-app path, home otherwise.
 * `//host` is rejected — it would leave the app (open redirect); the site root is the public page, not the app.
 */
export const resolveRedirectTarget = (redirectTo: string | undefined): string =>
  redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//') && redirectTo !== '/'
    ? redirectTo
    : HOME_PATH;
