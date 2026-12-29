import { LANGUAGES } from '@set-forge/ui/lib';
import type { MetadataRoute } from 'next';

import { SITE_ORIGIN, SITE_PATHS, type SitePath } from '../config/site';

export const dynamic = 'force-static';

const entries = (path: SitePath): MetadataRoute.Sitemap => {
  const languages = Object.fromEntries(LANGUAGES.map(({ code }) => [code, `${SITE_ORIGIN}/${code}${path}`]));

  return LANGUAGES.map(({ code }) => ({ url: `${SITE_ORIGIN}/${code}${path}`, alternates: { languages } }));
};

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(SITE_PATHS).flatMap(entries);
}
