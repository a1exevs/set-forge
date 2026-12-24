import { FC } from 'react';

import classes from './brand-wordmark.module.css';

type Props = {
  title?: string;
  leadingTitle?: string;
  titleAs?: 'span' | 'h1';
  /** Where the mark sits in its row: at the start, or centred (a page of its own). */
  align?: 'start' | 'center';
};

const BrandWordmark: FC<Props> = ({ title, leadingTitle, titleAs: TitleTag = 'span', align = 'start' }) => {
  const classNames: string = [classes.wordmark, align === 'center' && classes.center].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      {leadingTitle && <span className={classes.leadingTitle}>{leadingTitle}</span>}
      <img src="/favicon.svg" alt="" className={classes.icon} width={512} height={512} aria-hidden />
      {title && <TitleTag className={classes.title}>{title}</TitleTag>}
    </div>
  );
};

export default BrandWordmark;
