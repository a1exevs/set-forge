import { BrandWordmark } from '@set-forge/ui';
import { type Language, LANGUAGES } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './hero.module.css';
import type { Texts } from '../../texts/texts';
import Part from '../engineering/part';
import Plate from '../plate/plate';
import RolledHeading from '../rolled-heading/rolled-heading-logic-layer';
import WaysIn from '../ways-in/ways-in';

type Props = {
  language: Language;
  texts: Texts;
};

const Hero: FC<Props> = ({ language, texts }) => (
  <Plate metal="cold" labelledBy="hero">
    <header className={classes.header}>
      <BrandWordmark title={texts.brand} />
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
    <Part id="heading" texts={texts.engineering}>
      <RolledHeading id="hero" billet={texts.billet} sheet={texts.sheet} />
    </Part>
    <div className={classes.foot}>
      <p className={classes.lead}>{texts.lead}</p>
      <WaysIn texts={texts} withSignIn />
    </div>
  </Plate>
);

export default Hero;
