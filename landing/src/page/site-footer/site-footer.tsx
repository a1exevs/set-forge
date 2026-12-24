import type { FC } from 'react';

import classes from './site-footer.module.css';
import { APP_PATHS, SOURCE_CODE_URL } from '../../config/app-paths';
import type { Texts } from '../../texts/texts';
import Plate from '../plate/plate';

type Props = {
  texts: Texts;
};

const SiteFooter: FC<Props> = ({ texts }) => (
  <Plate as="footer" metal="surface">
    <div className={classes.links}>
      <a href={APP_PATHS.privacy}>{texts.privacy}</a>
      <a href={APP_PATHS.terms}>{texts.terms}</a>
      <a href={SOURCE_CODE_URL}>{texts.sourceCode}</a>
    </div>
  </Plate>
);

export default SiteFooter;
