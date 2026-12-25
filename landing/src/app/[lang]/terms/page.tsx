import type { Language } from '@set-forge/ui/lib';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { SITE_PATHS } from '../../../config/site';
import { TERMS_EFFECTIVE_DATE, termsContent } from '../../../legal/terms-content';
import { pageMetadata } from '../../../lib/page-metadata';
import LegalDocument from '../../../page/legal-document/legal-document';
import { TEXTS } from '../../../texts/texts';

type Props = { params: Promise<{ lang: Language }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { brand, documents } = TEXTS[lang];

  return pageMetadata({
    language: lang,
    path: SITE_PATHS.terms,
    title: `${termsContent[lang].title} — ${brand}`,
    description: documents.terms,
  });
}

export default async function TermsPage({ params }: Props): Promise<ReactElement> {
  const { lang } = await params;

  return (
    <LegalDocument
      language={lang}
      texts={TEXTS[lang]}
      path={SITE_PATHS.terms}
      content={termsContent[lang]}
      effectiveDate={TERMS_EFFECTIVE_DATE}
    />
  );
}
