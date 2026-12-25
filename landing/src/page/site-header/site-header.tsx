import { BrandWordmark, ButtonLink } from '@set-forge/ui';
import type { Language } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './site-header.module.css';
import { APP_PATHS } from '../../config/app-paths';
import { MENU } from '../../config/menu';
import type { Texts } from '../../texts/texts';
import Languages from '../languages/languages-logic-layer';
import Plate from '../plate/plate';

type Props = {
  language: Language;
  texts: Texts;
};

const SiteHeader: FC<Props> = ({ language, texts }) => (
  <div className={classes.bar}>
    <Plate as="header" metal="cold">
      <div className={classes.row}>
        <div className={classes.mark} role="img" aria-label={texts.brand}>
          <BrandWordmark />
        </div>
        <div className={classes.brand}>
          <BrandWordmark title={texts.brand} />
        </div>
        <nav className={classes.menu} aria-label={texts.menu.label}>
          {MENU.map((id: (typeof MENU)[number]) => (
            <a key={id} className={classes.link} href={`#${id}`}>
              {texts.menu[id]}
            </a>
          ))}
        </nav>
        <div className={classes.languages}>
          <Languages language={language} label={texts.languages} />
        </div>
        <div className={classes.guest}>
          <ButtonLink href={APP_PATHS.signIn} variant="secondary">
            {texts.signIn}
          </ButtonLink>
          <ButtonLink href={APP_PATHS.signUp}>{texts.signUp}</ButtonLink>
        </div>
        <div className={classes.member}>
          <ButtonLink href={APP_PATHS.home}>{texts.toApp}</ButtonLink>
        </div>
      </div>
    </Plate>
  </div>
);

export default SiteHeader;
