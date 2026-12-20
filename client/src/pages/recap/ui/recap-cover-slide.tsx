import { FC } from 'react';

import { ForgeAnvil } from '@shared/ui';

import classes from './recap-slide.module.css';

type Props = {
  year: number;
  title: string;
  subtitle: string;
  hint: string;
};

/** The opening slide: the year over an anvil strung with lights. */
const RecapCoverSlide: FC<Props> = ({ year, title, subtitle, hint }) => (
  <div className={`${classes.slide} ${classes.cover}`}>
    <span className={classes.anvil}>
      <ForgeAnvil />
    </span>
    <p className={classes.year}>{year}</p>
    <h1 className={classes.title}>{title}</h1>
    <p className={classes.sub}>{subtitle}</p>
    <p className={classes.hint}>{hint}</p>
  </div>
);

export default RecapCoverSlide;
