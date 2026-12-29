import { type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { Metadata } from 'next';

import type { SitePath } from '../config/site';

type Page = { language: Language; path: SitePath; title: string; description: string };

/** What a crawler and a link preview read of a page: its own words, its address and the same page in every language. */
export const pageMetadata = ({ language, path, title, description }: Page): Metadata => ({
  title,
  description,
  alternates: {
    canonical: `/${language}${path}`,
    // Without a language the address leads to the one of the browser: the page for everyone else
    languages: {
      ...Object.fromEntries(LANGUAGES.map(({ code }) => [code, `/${code}${path}`])),
      'x-default': path || '/',
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'Set Forge',
    title,
    description,
    url: `/${language}${path}`,
    locale: language,
    alternateLocale: LANGUAGES.map(({ code }) => code).filter(code => code !== language),
    images: ['/logo-og.png'],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/logo-og.png'] },
});
