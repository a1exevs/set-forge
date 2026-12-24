import { ButtonLink } from '@set-forge/ui';
import type { FC, PropsWithChildren } from 'react';

import classes from './ways-in.module.css';
import { APP_PATHS } from '../../config/app-paths';
import type { Texts } from '../../texts/texts';

type Props = PropsWithChildren<{
  texts: Texts;
}>;

const WaysIn: FC<Props> = ({ texts, children }) => (
  <div className={classes.root}>
    <div className={classes.guest}>
      <ButtonLink href={APP_PATHS.signUp} size="lg">
        {texts.signUp}
      </ButtonLink>
    </div>
    <div className={classes.member}>
      <ButtonLink href={APP_PATHS.home} size="lg">
        {texts.openApp}
      </ButtonLink>
    </div>
    {children}
  </div>
);

export default WaysIn;
