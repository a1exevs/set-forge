// What the built page of a language must hold for a crawler, a link preview and a visitor without scripts, and how much
// script it may load. Pure functions over the HTML: `check-build.ts` runs them on `landing/out`.

/** The scripts a modern browser loads with the page, gzipped. */
export const INITIAL_SCRIPT_BUDGET_BYTES = 150 * 1024;

type PageTarget = {
  language: string;
  languages: readonly string[];
  origin: string;
  /** The page under the language: empty for the home page. */
  path?: string;
};

const attributesOf = (tag: string): Record<string, string> =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, name = '', value = '']) => [name.toLowerCase(), value]),
  );

const tagsOf = (html: string, name: string): Record<string, string>[] =>
  [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'g'))].map(([, attributes = '']) => attributesOf(attributes));

/** The addresses of the page's scripts; the polyfills of old browsers (`nomodule`) are never loaded by the others. */
export const initialScripts = (html: string): string[] =>
  tagsOf(html, 'script').flatMap(({ src, nomodule }) => (src !== undefined && nomodule === undefined ? [src] : []));

const contentOf = (html: string, pattern: RegExp): string => pattern.exec(html)?.[1] ?? '';

/** The title and the description a crawler tells pages by. */
export const pageWords = (html: string): { title: string; description: string } => ({
  title: contentOf(html, /<title>([^<]+)<\/title>/),
  description: tagsOf(html, 'meta').find(({ name }) => name === 'description')?.content ?? '',
});

/** What is missing in the page, in words; empty when nothing is. */
export function pageProblems(html: string, { language, languages, origin, path = '' }: PageTarget): string[] {
  const metas = tagsOf(html, 'meta');
  const links = tagsOf(html, 'link');
  const content = (key: string): string | undefined =>
    metas.find(({ name, property }) => name === key || property === key)?.content;
  const alternates = new Map(
    links.filter(({ rel }) => rel === 'alternate').map(({ hreflang, href }) => [hreflang, href]),
  );
  const anchors = tagsOf(html, 'a').map(({ href }) => href);
  const url = `${origin}/${language}${path}`;

  const expectations: [string, boolean][] = [
    [`<html lang="${language}">`, tagsOf(html, 'html')[0]?.lang === language],
    ['a title', /<title>[^<]+<\/title>/.test(html)],
    ['one h1', tagsOf(html, 'h1').length === 1],
    ['a canonical address', links.some(({ rel, href }) => rel === 'canonical' && href === url)],
    ...languages.map((code): [string, boolean] => [
      `an alternate ${code}`,
      alternates.get(code) === `${origin}/${code}${path}`,
    ]),
    ['an alternate x-default', alternates.get('x-default') === `${origin}${path}`],
    ...['description', 'og:title', 'og:description', 'twitter:card'].map((key): [string, boolean] => [
      key,
      Boolean(content(key)),
    ]),
    ['og:url', content('og:url') === url],
    ['og:image with an absolute address', content('og:image')?.startsWith(`${origin}/`) ?? false],
    ['a link to sign in', anchors.includes('/login')],
    ['a link to sign up', anchors.includes('/register')],
  ];

  return expectations.filter(([, met]) => !met).map(([name]) => `no ${name}`);
}
