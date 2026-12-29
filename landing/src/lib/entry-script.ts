import { LANGUAGES, SIGNED_IN_MARK_KEY, THEME_STORAGE_KEY } from '@set-forge/ui/lib';

import { APP_PATHS } from '../config/app-paths';

const HOMES = JSON.stringify(LANGUAGES.map(({ code }) => `/${code}`));

/**
 * Runs in the head, before the first paint: the installed app opened at the site root goes on to its home (a legal
 * document stays open there), and a signed-in visitor sees the way into the app without a flicker, also after signing in
 * or out in another tab (session/public-page, session/legal-pages).
 */
export const ENTRY_SCRIPT = `(function () {
  var installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (installed && ${HOMES}.indexOf(location.pathname) !== -1) {
    location.replace('${APP_PATHS.home}');
    return;
  }
  function mark() {
    try {
      document.documentElement.toggleAttribute('data-signed-in', localStorage.getItem('${SIGNED_IN_MARK_KEY}') !== null);
      var stored = JSON.parse(localStorage.getItem('${THEME_STORAGE_KEY}') || '{}');
      var light = !!stored.state && stored.state.theme === 'light';
      document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    } catch (error) {}
  }
  mark();
  addEventListener('pageshow', mark);
  addEventListener('storage', mark);
})();`;
