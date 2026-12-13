import { Link } from '@tanstack/react-router';
import { X } from 'lucide-react';
import { FC } from 'react';

import { ForgeAnvil, IconButton } from '@shared/ui';

import classes from './recap-banner.module.scss';

type Props = {
  eyebrow: string;
  title: string;
  openLabel: string;
  /** The link's name for readers: the visible word plus what it opens, apart from the cards' own Open links. */
  openName: string;
  closeLabel: string;
  /** Opens with a reveal: the banner came after the lists were already on screen. */
  animate: boolean;
  onClose: () => void;
};

/** The year recap is ready: a forge card above the lists that opens the recap or goes away. */
const RecapBanner: FC<Props> = ({ eyebrow, title, openLabel, openName, closeLabel, animate, onClose }) => (
  <div className={classes.reveal} data-animate={animate || undefined}>
    <section className={classes.banner} aria-label={eyebrow}>
      <IconButton className={classes.close} size="sm" aria-label={closeLabel} onClick={onClose}>
        <X size={16} aria-hidden />
      </IconButton>
      <div className={classes.body}>
        <ForgeAnvil className={classes.anvil} />
        <div className={classes.text}>
          <p className={classes.eyebrow}>{eyebrow}</p>
          <p className={classes.title}>{title}</p>
        </div>
      </div>
      <Link to="/recap" className={classes.open} aria-label={openName}>
        {openLabel}
      </Link>
    </section>
  </div>
);

export default RecapBanner;
