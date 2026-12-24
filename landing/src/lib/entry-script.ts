import { SIGNED_IN_MARK_KEY } from '@set-forge/ui/lib';

import { APP_PATHS } from '../config/app-paths';

/**
 * Runs in the head, before the first paint: the installed app opened at the site root goes on to its home, and a
 * signed-in visitor sees the way into the app without a flicker, also after signing in or out in another tab
 * (session/public-page).
 */
export const ENTRY_SCRIPT = `(function () {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    location.replace('${APP_PATHS.home}');
    return;
  }
  function mark() {
    try {
      document.documentElement.toggleAttribute('data-signed-in', localStorage.getItem('${SIGNED_IN_MARK_KEY}') !== null);
    } catch (error) {}
  }
  mark();
  addEventListener('pageshow', mark);
  addEventListener('storage', mark);
})();`;
