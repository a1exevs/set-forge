import { LANGUAGES } from '@set-forge/ui/lib';
import type { MetadataRoute } from 'next';

import { SITE_ORIGIN } from '../config/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LANGUAGES.map(({ code }) => [code, `${SITE_ORIGIN}/${code}`]));

  return LANGUAGES.map(({ code }) => ({ url: `${SITE_ORIGIN}/${code}`, alternates: { languages } }));
}
