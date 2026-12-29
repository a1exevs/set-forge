// Serves the built public site (`landing/out`) next to the app in the Vite servers — dev, the e2e run, the stand — by
// the rules nginx has in production (client/nginx.conf). The two are kept in step by hand: a new address of the public
// site goes to both, and so does a new route of the app.

import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const SITE_DIR = join(import.meta.dirname, '..', '..', 'landing', 'out');
const SITE_PATHS = /^\/(?:(?:en|ru)(?:\.txt|\/.*)?|_next\/.*|robots\.txt|sitemap\.xml)$/;
const DOCUMENT_PATHS = /^\/(?:privacy|terms)\/?$/;
const PAGE_WITH_SLASH_PATHS = /^\/(?:en|ru)(?:\/privacy|\/terms)?\/$/;
const NOT_FOUND_PATHS = /^\/(?:en|ru)\/404(?:\.html|\.txt)?$/;

/** The routes of the app; the same expression names them in client/nginx.conf. */
export const APP_PATHS = /^\/(create|history|lists|login|profile|recap|register|settings|(edit|workout)\/[^/]+)\/?$/;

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

/** A page nobody has: a browser opens it as a document, and it is neither a route of the app nor a file. */
export const isUnknownPage = (pathname: string, accept: string | undefined): boolean =>
  (accept ?? '').includes('text/html') &&
  !APP_PATHS.test(pathname) &&
  !/^\/(?:api\/|@)/.test(pathname) &&
  extname(pathname) === '';

const sendNotFound = async (response: ServerResponse, language: 'en' | 'ru'): Promise<void> => {
  const body = await readFile(join(SITE_DIR, language, '404.html')).catch(
    () => 'Not found. The public site is not built: npm run landing:build',
  );
  response.writeHead(404, { 'Content-Type': CONTENT_TYPES['.html'], Vary: 'Accept-Language' }).end(body);
};

/** A middleware of a Vite server: answers the addresses of the public site and leaves those of the app to it. */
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

  if (PAGE_WITH_SLASH_PATHS.test(pathname)) {
    response.writeHead(301, { Location: `${pathname.slice(0, -1)}${search}` }).end();
    return;
  }

  const language = siteLanguage(request.headers['accept-language']);
  if (DOCUMENT_PATHS.test(pathname)) {
    const document = pathname.replaceAll('/', '');
    response.writeHead(302, { Location: `/${language}/${document}${search}`, Vary: 'Accept-Language' }).end();
    return;
  }

  const file = siteFile(pathname);
  if (!file) {
    if (isUnknownPage(pathname, request.headers.accept)) {
      await sendNotFound(response, language);
      return;
    }
    next();
    return;
  }

  const section = pathname.startsWith('/ru') ? 'ru' : 'en';
  if (NOT_FOUND_PATHS.test(pathname)) {
    await sendNotFound(response, section);
    return;
  }

  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    await sendNotFound(response, section);
  }
}
