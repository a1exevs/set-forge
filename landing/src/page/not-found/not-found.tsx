import { ButtonLink } from '@set-forge/ui';
import type { Language } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './not-found.module.css';
import type { Texts } from '../../texts/texts';
import Languages from '../languages/languages-logic-layer';
import Plate from '../plate/plate';
import SiteFooter from '../site-footer/site-footer';
import SiteHeader from '../site-header/site-header';

type Props = {
  language: Language;
  texts: Texts;
};

const HEADING_ID = 'not-found';

const NotFound: FC<Props> = ({ language, texts }) => (
  <>
    <SiteHeader language={language} texts={texts} />
    <main>
      <Plate metal="cold" labelledBy={HEADING_ID}>
        <div className={classes.languages}>
          <Languages language={language} label={texts.languages} />
        </div>
        <div className={classes.words}>
          <p className={classes.code}>{texts.notFound.code}</p>
          <h1 id={HEADING_ID} className={classes.heading}>
            {texts.notFound.heading}
          </h1>
          <p className={classes.text}>{texts.notFound.text}</p>
          <div>
            <ButtonLink href={`/${language}`} size="lg">
              {texts.notFound.home}
            </ButtonLink>
          </div>
        </div>
      </Plate>
    </main>
    <SiteFooter language={language} texts={texts} />
  </>
);

export default NotFound;
