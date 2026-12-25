import { type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './languages.module.css';
import { SITE_PATHS, type SitePath } from '../../config/site';

type Props = {
  language: Language;
  label: string;
  /** The page the links stay on. */
  path?: SitePath;
};

/** The page in its other languages: plain links, each to its own address. */
const Languages: FC<Props> = ({ language, label, path = SITE_PATHS.home }) => (
  <nav className={classes.languages} aria-label={label}>
    {LANGUAGES.map(({ code, name }: (typeof LANGUAGES)[number]) => (
      <a
        key={code}
        className={classes.language}
        href={`/${code}${path}`}
        hrefLang={code}
        lang={code}
        aria-current={code === language ? 'page' : undefined}
      >
        {name}
      </a>
    ))}
  </nav>
);

export default Languages;
