import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { initialScripts, pageProblems } from '../page-checks.ts';

const TARGET = { language: 'en', languages: ['en', 'ru'], origin: 'https://site.test' };

const PAGE = `<html lang="en"><head><title>Set Forge</title>
<meta name="description" content="Plan"/><link rel="canonical" href="https://site.test/en"/>
<link rel="alternate" hrefLang="en" href="https://site.test/en"/>
<link rel="alternate" hrefLang="ru" href="https://site.test/ru"/>
<link rel="alternate" hrefLang="x-default" href="https://site.test"/>
<meta property="og:title" content="Set Forge"/><meta property="og:description" content="Plan"/>
<meta property="og:url" content="https://site.test/en"/>
<meta property="og:image" content="https://site.test/logo-og.png"/><meta name="twitter:card" content="summary"/>
<script src="/_next/a.js" async=""></script><script src="/_next/old.js" noModule=""></script><script>inline()</script>
</head><body><h1>Forge</h1><a href="/login">Log in</a><a href="/register">Sign up</a></body></html>`;

describe('page checks', () => {
  it('finds nothing missing in a complete page', () => {
    assert.deepEqual(pageProblems(PAGE, TARGET), []);
  });

  it('names what is missing', () => {
    const broken = PAGE.replace('hrefLang="ru"', 'hrefLang="de"').replace('href="/login"', 'href="/lists"');

    assert.deepEqual(pageProblems(broken, TARGET), ['no an alternate ru', 'no a link to sign in']);
    assert.ok(pageProblems(PAGE, { ...TARGET, origin: 'https://other.test' }).includes('no a canonical address'));
  });

  it('counts the scripts a modern browser loads', () => {
    assert.deepEqual(initialScripts(PAGE), ['/_next/a.js']);
  });
});
