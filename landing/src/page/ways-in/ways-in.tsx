import { ButtonLink } from '@set-forge/ui';
import type { FC } from 'react';

import classes from './ways-in.module.css';
import { APP_PATHS } from '../../config/app-paths';
import type { Texts } from '../../texts/texts';

type Props = {
  texts: Texts;
  /** Next to the way to sign up, for the visitor who already has an account. */
  withSignIn?: boolean;
};

const WaysIn: FC<Props> = ({ texts, withSignIn = false }) => (
  <>
    <div className={classes.guest}>
      <ButtonLink href={APP_PATHS.signUp} size="lg">
        {texts.signUp}
      </ButtonLink>
      {withSignIn && (
        <ButtonLink href={APP_PATHS.signIn} size="lg" variant="secondary">
          {texts.signIn}
        </ButtonLink>
      )}
    </div>
    <div className={classes.member}>
      <ButtonLink href={APP_PATHS.home} size="lg">
        {texts.openApp}
      </ButtonLink>
    </div>
  </>
);

export default WaysIn;
