import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { APP_PATHS, isUnknownPage, servePublicSite, siteFile, siteLanguage } from '../public-site.ts';

describe('public site', () => {
  it('takes the first language of the browser', () => {
    assert.equal(siteLanguage('ru-RU,ru;q=0.9,en;q=0.8'), 'ru');
    assert.equal(siteLanguage('RU'), 'ru');
    assert.equal(siteLanguage('en-US,en;q=0.9,ru;q=0.8'), 'en');
    assert.equal(siteLanguage('run'), 'en');
    assert.equal(siteLanguage(undefined), 'en');
  });

  it('owns its pages, chunks and crawler files and leaves the rest to the app', () => {
    assert.match(siteFile('/en') ?? '', /out[\\/]en\.html$/);
    assert.match(siteFile('/_next/static/a.js') ?? '', /out[\\/]_next[\\/]static[\\/]a\.js$/);
    assert.match(siteFile('/robots.txt') ?? '', /robots\.txt$/);
    for (const path of ['/lists', '/login', '/english', '/en-US', '/api/1.0/health', '/assets/index.js']) {
      assert.equal(siteFile(path), null, path);
    }
  });

  // @invariant session/unknown-address
  it('knows every route of the app, and nginx knows the same ones', () => {
    const client = join(import.meta.dirname, '..', '..');
    const routeTree = readFileSync(join(client, 'src/app/router/route-tree.gen.ts'), 'utf8');
    const routes = [...routeTree.matchAll(/fullPath: '([^']+)'/g)].map(([, path = '']) => path);
    assert.ok(routes.includes('/lists') && routes.includes('/edit/$id'));
    for (const route of routes) {
      assert.match(route.replaceAll(/\$\w+/g, '7'), APP_PATHS);
    }

    const nginx = readFileSync(join(client, 'nginx.conf'), 'utf8');
    assert.ok(nginx.includes(`location ~ ${APP_PATHS.source.replaceAll('\\/', '/')} {`));
  });

  it('takes for unknown only a page that neither site has', () => {
    const html = 'text/html,application/xhtml+xml';
    for (const path of ['/foo', '/lists/foo', '/edit', '/edit/7/foo', '/privacy-old']) {
      assert.equal(isUnknownPage(path, html), true, path);
    }
    for (const path of ['/lists', '/edit/7', '/workout/7/', '/api/1.0/health', '/@vite/client', '/logo.svg']) {
      assert.equal(isUnknownPage(path, html), false, path);
    }
    assert.equal(isUnknownPage('/src/app', '*/*'), false);
  });

  it('leads a page with a slash at the end to the page', async () => {
    for (const page of ['/en', '/ru', '/en/privacy', '/ru/terms']) {
      let answer: unknown[] = [];
      const response = {
        writeHead: (status: number, { Location }: { Location: string }) => {
          answer = [status, Location];
          return { end: (): void => undefined };
        },
      } as unknown as ServerResponse;
      await servePublicSite({ url: `${page}/?from=mail`, headers: {} } as IncomingMessage, response, assert.fail);
      assert.deepEqual(answer, [301, `${page}?from=mail`]);
    }
  });

  it('never leaves its folder', () => {
    assert.equal(siteFile('/_next/../../../package.json'), null);
  });
});
