// Serves the built public site (`landing/out`) next to the app in the Vite servers — dev, the e2e run, the stand — by
// the rules nginx has in production (client/nginx.conf). The two are kept in step by hand: a new address of the public
// site goes to both.

import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const SITE_DIR = join(import.meta.dirname, '..', '..', 'landing', 'out');
const SITE_PATHS = /^\/(?:(?:en|ru)(?:\.txt|\/.*)?|_next\/.*|robots\.txt|sitemap\.xml)$/;
const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

/** The language the site root leads to: Russian for a browser that prefers it, English for any other. */
export const siteLanguage = (acceptLanguage: string | undefined): 'en' | 'ru' =>
  /^\s*ru\b/i.test(acceptLanguage ?? '') ? 'ru' : 'en';

/** The file of the public site behind an address, or null when the address belongs to the app. */
export const siteFile = (pathname: string): string | null => {
  if (!SITE_PATHS.test(pathname)) {
    return null;
  }
  const file = normalize(join(SITE_DIR, extname(pathname) ? pathname : `${pathname}.html`));
  return file.startsWith(SITE_DIR + sep) ? file : null;
};

/** A middleware of a Vite server: answers the addresses of the public site and leaves the rest to the app. */
export async function servePublicSite(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): Promise<void> {
  const { pathname, search } = new URL(request.url ?? '/', 'http://localhost');
  if (pathname === '/') {
    const language = siteLanguage(request.headers['accept-language']);
    response.writeHead(302, { Location: `/${language}${search}`, Vary: 'Accept-Language' }).end();
    return;
  }

  if (/^\/(?:en|ru)\/$/.test(pathname)) {
    response.writeHead(301, { Location: `${pathname.slice(0, -1)}${search}` }).end();
    return;
  }

  const file = siteFile(pathname);
  if (!file) {
    next();
    return;
  }

  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response
      .writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end(`${pathname} is not in the build of the public site. Build it: npm run landing:build`);
  }
}
