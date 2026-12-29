import type { Language } from '@set-forge/ui/lib';
import type { ReactElement } from 'react';

import LandingPage from '../../page/landing-page';
import { TEXTS } from '../../texts/texts';

type Props = { params: Promise<{ lang: Language }> };

export default async function LanguagePage({ params }: Props): Promise<ReactElement> {
  const { lang } = await params;

  return <LandingPage language={lang} texts={TEXTS[lang]} />;
}
