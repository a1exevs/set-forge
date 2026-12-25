import { ElementType, FC } from 'react';

import classes from './brand-wordmark.module.css';

type Props = {
  title?: string;
  leadingTitle?: string;
  titleAs?: 'span' | 'h1';
  /** Where the mark sits in its row: at the start, or centred (a page of its own). */
  align?: 'start' | 'center';
  /** Where the icon leads; without it the icon is a picture. */
  home?: { as: ElementType; to: string; label: string };
};

const BrandWordmark: FC<Props> = ({ title, leadingTitle, titleAs: TitleTag = 'span', align = 'start', home }) => {
  const HomeLink = home?.as;
  const icon = <img src="/favicon.svg" alt="" className={classes.icon} width={512} height={512} aria-hidden />;
  const classNames: string = [classes.wordmark, align === 'center' && classes.center].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      {leadingTitle && <span className={classes.leadingTitle}>{leadingTitle}</span>}
      {home && HomeLink ? (
        <HomeLink to={home.to} className={classes.home} aria-label={home.label} title={home.label}>
          {icon}
        </HomeLink>
      ) : (
        icon
      )}
      {title && <TitleTag className={classes.title}>{title}</TitleTag>}
    </div>
  );
};

export default BrandWordmark;
