import { Children, FC, ReactNode, useCallback, useEffect, useState } from 'react';

import StoryPlayer from './story-player';

type Props = {
  /** Every child is one slide, in order. */
  children: ReactNode;
  /** The name of the whole player for assistive technology. */
  label: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  /** The position as read out after each page turn, 1-based. */
  positionLabel: (current: number, total: number) => string;
  onClose: () => void;
};

const StoryPlayerLogicLayer: FC<Props> = ({
  children,
  label,
  closeLabel,
  previousLabel,
  nextLabel,
  positionLabel,
  onClose,
}) => {
  const slides = Children.toArray(children);
  const total = slides.length;
  const [index, setIndex] = useState<number>(0);
  const current = Math.min(index, Math.max(total - 1, 0));

  const goTo = useCallback(
    (next: number): void => {
      setIndex(Math.max(0, Math.min(next, total - 1)));
    },
    [total],
  );

  const goPrevious = useCallback((): void => goTo(current - 1), [goTo, current]);
  const goNext = useCallback((): void => goTo(current + 1), [goTo, current]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === 'ArrowLeft') {
        goPrevious();
      } else if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return (): void => document.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrevious, onClose]);

  return (
    <StoryPlayer
      slide={slides[current] ?? null}
      current={current}
      total={total}
      label={label}
      closeLabel={closeLabel}
      previousLabel={previousLabel}
      nextLabel={nextLabel}
      position={positionLabel(current + 1, total)}
      onPrevious={goPrevious}
      onNext={goNext}
      onClose={onClose}
    />
  );
};

export default StoryPlayerLogicLayer;
