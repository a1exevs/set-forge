import { ButtonLink } from '@set-forge/ui';
import type { Language } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './hero.module.css';
import { PhoneDemo } from '../../demo/demo-parts';
import type { Texts } from '../../texts/texts';
import Part from '../engineering/part';
import Languages from '../languages/languages-logic-layer';
import Plate from '../plate/plate';
import RolledHeading from '../rolled-heading/rolled-heading-logic-layer';
import WaysIn from '../ways-in/ways-in';

type Props = {
  language: Language;
  texts: Texts;
};

const Hero: FC<Props> = ({ language, texts }) => (
  <Plate metal="cold" labelledBy="hero">
    <div className={classes.languages}>
      <Languages language={language} label={texts.languages} />
    </div>
    <div className={classes.layout}>
      <div className={classes.words}>
        <Part id="heading" texts={texts.engineering}>
          <RolledHeading id="hero" billet={texts.billet} sheet={texts.sheet} />
        </Part>
        <div className={classes.foot}>
          <p className={classes.lead}>{texts.lead}</p>
          <WaysIn texts={texts}>
            <ButtonLink href="#program" variant="secondary" size="lg">
              {texts.tryHere}
            </ButtonLink>
          </WaysIn>
          <p className={classes.terms}>{texts.free}</p>
        </div>
      </div>
      <div className={classes.phone}>
        <PhoneDemo />
      </div>
    </div>
  </Plate>
);

export default Hero;
