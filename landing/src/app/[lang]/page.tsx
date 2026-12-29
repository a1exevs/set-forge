import type { Language } from '@set-forge/ui/lib';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { SITE_PATHS } from '../../config/site';
import { pageMetadata } from '../../lib/page-metadata';
import LandingPage from '../../page/landing-page';
import { TEXTS } from '../../texts/texts';

type Props = { params: Promise<{ lang: Language }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { title, description } = TEXTS[lang];

  return pageMetadata({ language: lang, path: SITE_PATHS.home, title, description });
}

export default async function LanguagePage({ params }: Props): Promise<ReactElement> {
  const { lang } = await params;

  return <LandingPage language={lang} texts={TEXTS[lang]} />;
}
