'use client';

import { usePrefersReducedMotion } from '@set-forge/ui/lib';
import { type ComponentProps, type FC, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

import RolledHeading, { type Heat } from './rolled-heading';

type Props = Pick<ComponentProps<typeof RolledHeading>, 'id' | 'billet' | 'sheet'>;

/** Where the page itself strikes once, in percent of the heading. */
const FIRST_STRIKE = { x: 62, y: 58 };
const HEATS_AT_ONCE = 3;

const RolledHeadingLogicLayer: FC<Props> = ({ id, billet, sheet }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [heats, setHeats] = useState<Heat[]>([]);
  const nextId = useRef(0);

  const strikeAt = useCallback((box: DOMRect, x: number, y: number): void => {
    nextId.current += 1;
    const heat = { id: nextId.current, x, y };
    setHeats(previous => [...previous, heat].slice(-HEATS_AT_ONCE));
    void import('../../lib/sparks').then(({ strike }): void =>
      strike({ x: box.left + (box.width * x) / 100, y: box.top + (box.height * y) / 100 }, 'ember'),
    );
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout>;
    const strikeFirst = (): void => {
      // The page has settled: the strike never competes with what the visitor came to read
      timer = setTimeout((): void => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (box && box.bottom > 0) {
          strikeAt(box, FIRST_STRIKE.x, FIRST_STRIKE.y);
        }
      }, 600);
    };
    if (document.readyState === 'complete') {
      strikeFirst();
    } else {
      addEventListener('load', strikeFirst, { once: true });
    }
    return (): void => {
      clearTimeout(timer);
      removeEventListener('load', strikeFirst);
    };
  }, [id, reducedMotion, strikeAt]);

  const handleStrike = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>): void => {
    if (reducedMotion) {
      return;
    }
    const box = currentTarget.getBoundingClientRect();
    strikeAt(box, ((clientX - box.left) / box.width) * 100, ((clientY - box.top) / box.height) * 100);
  };

  return (
    <RolledHeading
      id={id}
      billet={billet}
      sheet={sheet}
      heats={heats}
      onStrike={handleStrike}
      onCooled={(cooled: number): void => setHeats(previous => previous.filter(heat => heat.id !== cooled))}
    />
  );
};

export default RolledHeadingLogicLayer;
