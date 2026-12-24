import { BrandWordmark, ButtonLink } from '@set-forge/ui';
import { type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './landing-page.module.css';
import { APP_PATHS, SOURCE_CODE_URL } from '../config/app-paths';
import type { Texts } from '../texts/texts';

type Props = {
  language: Language;
  texts: Texts;
};

const LandingPage: FC<Props> = ({ language, texts }) => (
  <div className={classes.page}>
    <header className={classes.header}>
      <BrandWordmark title="Set Forge" />
      <nav className={classes.languages} aria-label={texts.languages}>
        {LANGUAGES.map(({ code, name }: (typeof LANGUAGES)[number]) => (
          <a
            key={code}
            className={classes.language}
            href={`/${code}`}
            hrefLang={code}
            lang={code}
            aria-current={code === language ? 'page' : undefined}
          >
            {name}
          </a>
        ))}
      </nav>
    </header>

    <main className={classes.main}>
      <h1 className={classes.heading}>{texts.heading}</h1>
      <p className={classes.lead}>{texts.lead}</p>
      <div className={classes.guest}>
        <ButtonLink href={APP_PATHS.signUp} size="lg">
          {texts.signUp}
        </ButtonLink>
        <ButtonLink href={APP_PATHS.signIn} size="lg" variant="secondary">
          {texts.signIn}
        </ButtonLink>
      </div>
      <div className={classes.member}>
        <ButtonLink href={APP_PATHS.home} size="lg">
          {texts.openApp}
        </ButtonLink>
      </div>
    </main>

    <footer className={classes.footer}>
      <a href={APP_PATHS.privacy}>{texts.privacy}</a>
      <a href={APP_PATHS.terms}>{texts.terms}</a>
      <a href={SOURCE_CODE_URL}>{texts.sourceCode}</a>
    </footer>
  </div>
);

export default LandingPage;
