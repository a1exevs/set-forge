import type { Language } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './site-footer.module.css';
import { SOURCE_CODE_URL } from '../../config/app-paths';
import { SITE_PATHS } from '../../config/site';
import type { Texts } from '../../texts/texts';
import Plate from '../plate/plate';

type Props = {
  language: Language;
  texts: Texts;
};

const SiteFooter: FC<Props> = ({ language, texts }) => (
  <Plate as="footer" metal="surface">
    <div className={classes.links}>
      <a href={`/${language}${SITE_PATHS.privacy}`}>{texts.privacy}</a>
      <a href={`/${language}${SITE_PATHS.terms}`}>{texts.terms}</a>
      <a href={SOURCE_CODE_URL}>{texts.sourceCode}</a>
    </div>
  </Plate>
);

export default SiteFooter;
