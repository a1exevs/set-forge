import { isLanguage, type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { PropsWithChildren, ReactElement } from 'react';

import { SITE_ORIGIN } from '../../config/site';
import { FONT_VARIABLES } from '../../fonts/fonts';
import { ENTRY_SCRIPT } from '../../lib/entry-script';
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

/** What every page shares; its own words and addresses come from `pageMetadata`. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  manifest: '/manifest.json',
  // The files of the app (client/public), served at the same address
  icons: {
    icon: [
      { url: '/favicon-tab.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/favicon-180x180.png',
  },
};

export const viewport: Viewport = {
  // The page of the app in its first theme (client/index.html)
  themeColor: '#111827',
};

export default async function LanguageLayout({ children, params }: PropsWithChildren<Params>): Promise<ReactElement> {
  return (
    // The entry script sets an attribute before React takes over
    <html lang={await languageOf(params)} data-theme="dark" className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTRY_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
