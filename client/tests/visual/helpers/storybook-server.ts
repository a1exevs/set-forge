import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const STORYBOOK_PORT = 6107;

export const STORYBOOK_ORIGIN = `http://localhost:${STORYBOOK_PORT}`;

export const STORYBOOK_STATIC_DIR = resolve(process.cwd(), 'storybook-static');

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function serveFile(request: IncomingMessage, response: ServerResponse): void {
  const pathname = decodeURIComponent(new URL(request.url ?? '/', STORYBOOK_ORIGIN).pathname);
  const file = normalize(join(STORYBOOK_STATIC_DIR, pathname === '/' ? 'index.html' : pathname));
  if (!file.startsWith(STORYBOOK_STATIC_DIR) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
}

/** Playwright global setup: serves the built Storybook for the run and stops it at the end. */
export default async function startStorybookServer(): Promise<() => Promise<void>> {
  if (!existsSync(join(STORYBOOK_STATIC_DIR, 'index.json'))) {
    throw new Error(`No built Storybook in ${STORYBOOK_STATIC_DIR}: run \`npm run build-storybook\` first.`);
  }
  const server = createServer(serveFile);
  await new Promise<void>((done: () => void) => server.listen(STORYBOOK_PORT, done));

  return () => new Promise<void>((done: () => void) => server.close(() => done()));
}
