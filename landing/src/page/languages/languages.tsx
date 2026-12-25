import { type Language, LANGUAGES } from '@set-forge/ui/lib';
import { ChevronDown, Globe } from 'lucide-react';
import type { FC, RefObject } from 'react';

import classes from './languages.module.css';
import { SITE_PATHS, type SitePath } from '../../config/site';

type Props = {
  language: Language;
  label: string;
  /** The page the links stay on. */
  path?: SitePath;
  listRef: RefObject<HTMLDetailsElement | null>;
};

/** The language list of the app made of plain links, each to its own address: it opens without scripts. */
const Languages: FC<Props> = ({ language, label, path = SITE_PATHS.home, listRef }) => (
  <nav aria-label={label}>
    <details ref={listRef} className={classes.languages}>
      <summary className={classes.current}>
        <Globe size={16} strokeWidth={1.75} aria-hidden />
        <span className={classes.label}>{label}</span>
        {LANGUAGES.find(({ code }) => code === language)?.name}
        <ChevronDown className={classes.mark} size={14} strokeWidth={1.75} aria-hidden />
      </summary>
      <ul className={classes.list}>
        {LANGUAGES.map(({ code, name }: (typeof LANGUAGES)[number]) => (
          <li key={code}>
            <a
              className={classes.language}
              href={`/${code}${path}`}
              hrefLang={code}
              lang={code}
              aria-current={code === language ? 'page' : undefined}
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  </nav>
);

export default Languages;
