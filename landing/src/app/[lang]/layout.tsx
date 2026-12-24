import { isLanguage, type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { PropsWithChildren, ReactElement } from 'react';

import { SITE_ORIGIN } from '../../config/site';
import { FONT_VARIABLES } from '../../fonts/fonts';
import { ENTRY_SCRIPT } from '../../lib/entry-script';
import { TEXTS } from '../../texts/texts';
import '../globals.css';

type Params = { params: Promise<{ lang: string }> };

/** Only the languages below exist; any other address is the app's. */
export const dynamicParams = false;

export function generateStaticParams(): { lang: Language }[] {
  return LANGUAGES.map(({ code }) => ({ lang: code }));
}

const languageOf = async (params: Params['params']): Promise<Language> => {
  const { lang } = await params;
  return isLanguage(lang) ? lang : notFound();
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const language = await languageOf(params);
  const { title, description } = TEXTS[language];

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title,
    description,
    alternates: {
      canonical: `/${language}`,
      // The root sends a visitor to the language of the browser: the page for everyone else
      languages: { ...Object.fromEntries(LANGUAGES.map(({ code }) => [code, `/${code}`])), 'x-default': '/' },
    },
    openGraph: {
      type: 'website',
      siteName: 'Set Forge',
      title,
      description,
      url: `/${language}`,
      locale: language,
      alternateLocale: LANGUAGES.map(({ code }) => code).filter(code => code !== language),
      images: ['/logo-og.png'],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/logo-og.png'] },
    manifest: '/manifest.json',
    // The files of the app (client/public), served at the same address
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      ],
      apple: '/favicon-180x180.png',
    },
  };
}

export const viewport: Viewport = {
  // The steel plate, the first one (plate.module.css)
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#cfd4d7' },
    { media: '(prefers-color-scheme: dark)', color: '#1f2629' },
  ],
  colorScheme: 'light dark',
};

export default async function LanguageLayout({ children, params }: PropsWithChildren<Params>): Promise<ReactElement> {
  return (
    // The entry script sets an attribute before React takes over
    <html lang={await languageOf(params)} className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTRY_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
