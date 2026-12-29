import { FC } from 'react';

import classes from './user-avatar.module.css';

type Props = {
  letter: string;
};

const UserAvatar: FC<Props> = ({ letter }) => {
  return (
    <div className={classes.avatar} aria-hidden>
      <span className={classes.letter}>{letter}</span>
    </div>
  );
};

export default UserAvatar;
