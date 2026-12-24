import { Button } from '@set-forge/ui';
import { Link } from '@tanstack/react-router';
import { FC } from 'react';

import { HOME_PATH } from '@shared/config';

import classes from './not-found-message.module.css';

type Props = {
  title: string;
  backToLink?: string;
  backToLabel: string;
};

const NotFoundMessage: FC<Props> = ({ title, backToLink = HOME_PATH, backToLabel }) => {
  return (
    <div className={classes.container}>
      <h2 className={classes.title}>{title}</h2>
      <Link to={backToLink} className={classes.link}>
        <Button>{backToLabel}</Button>
      </Link>
    </div>
  );
};

export default NotFoundMessage;
