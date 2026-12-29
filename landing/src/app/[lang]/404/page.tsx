import type { Language } from '@set-forge/ui/lib';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import NotFound from '../../../page/not-found/not-found';
import { TEXTS } from '../../../texts/texts';

type Props = { params: Promise<{ lang: Language }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { brand, notFound } = TEXTS[lang];

  return { title: `${notFound.title} — ${brand}`, robots: { index: false } };
}

/** The answer to an unknown address: the server gives it with the status 404 and never at an address of its own. */
export default async function NotFoundPage({ params }: Props): Promise<ReactElement> {
  const { lang } = await params;

  return <NotFound language={lang} texts={TEXTS[lang]} />;
}
