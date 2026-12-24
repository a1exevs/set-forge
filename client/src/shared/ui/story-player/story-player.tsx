import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FC, ReactNode, RefObject } from 'react';

import classes from './story-player.module.css';
import IconButton from '../icon-button/icon-button';

type Props = {
  playerRef: RefObject<HTMLElement | null>;
  slideRef: RefObject<HTMLDivElement | null>;
  slide: ReactNode;
  current: number;
  total: number;
  label: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  position: string;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
};

const StoryPlayer: FC<Props> = ({
  playerRef,
  slideRef,
  slide,
  current,
  total,
  label,
  closeLabel,
  previousLabel,
  nextLabel,
  position,
  onPrevious,
  onNext,
  onClose,
}) => {
  const isFirst = current === 0;
  const isLast = current >= total - 1;

  return (
    <section ref={playerRef} className={classes.player} aria-label={label} aria-roledescription="carousel">
      <div className={classes.top}>
        <div className={classes.bars} aria-hidden="true">
          {Array.from({ length: total }, (_: unknown, bar: number) => (
            <span key={bar} className={classes.bar} data-filled={bar <= current || undefined} />
          ))}
        </div>
        <IconButton variant="inherit" aria-label={closeLabel} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </IconButton>
      </div>

      <div
        key={current}
        ref={slideRef}
        className={classes.slide}
        role="group"
        aria-roledescription="slide"
        aria-label={position}
      >
        {slide}
      </div>

      <div className={classes.tapZones} aria-hidden="true">
        <div className={classes.tapPrevious} onClick={onPrevious} />
        <div className={classes.tapNext} onClick={onNext} />
      </div>

      <div className={`${classes.arrow} ${classes.previous}`}>
        <IconButton
          variant="inherit"
          shape="circle"
          aria-label={previousLabel}
          data-arrow="previous"
          aria-disabled={isFirst || undefined}
          onClick={onPrevious}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </IconButton>
      </div>
      <div className={`${classes.arrow} ${classes.next}`}>
        <IconButton
          variant="inherit"
          shape="circle"
          aria-label={nextLabel}
          data-arrow="next"
          aria-disabled={isLast || undefined}
          onClick={onNext}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </IconButton>
      </div>

      <p className={classes.position} aria-live="polite">
        {position}
      </p>
    </section>
  );
};

export default StoryPlayer;
