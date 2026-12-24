import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { siteFile, siteLanguage } from '../public-site.ts';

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

  it('never leaves its folder', () => {
    assert.equal(siteFile('/_next/../../../package.json'), null);
  });
});
