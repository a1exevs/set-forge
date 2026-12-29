import { FC } from 'react';

import { legalDocumentPath } from '@shared/config';
import type { Language, Translate } from '@shared/lib';

import classes from './legal-footer.module.css';

type Props = {
  t: Translate;
  language: Language;
  /** Optional extra class for page-specific outer spacing (the widget owns the inner styling). */
  className?: string;
};

const LegalFooter: FC<Props> = ({ t, language, className }) => {
  return (
    <footer className={className ? `${classes.legal} ${className}` : classes.legal}>
      <a href={legalDocumentPath('privacy', language)} className={classes.legalLink}>
        {t('legal.privacyPolicy')}
      </a>
      <a href={legalDocumentPath('terms', language)} className={classes.legalLink}>
        {t('legal.termsOfUse')}
      </a>
    </footer>
  );
};

export default LegalFooter;
