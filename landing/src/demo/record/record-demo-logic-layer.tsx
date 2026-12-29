import { resolveRecapYear } from '@set-forge/ui';
import { type FC, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { recapLine } from './recap-line';
import RecordDemo from './record-demo';
import { useDemo } from '../demo-provider';

const RecordDemoLogicLayer: FC = () => {
  const { state, texts } = useDemo();
  // The page is built once: the season is known only in the browser
  const recapYear = useSyncExternalStore<number | null>(
    () => () => undefined,
    () => resolveRecapYear(new Date()),
    () => null,
  );

  const latestRef = useRef<HTMLDivElement>(null);
  const [seenAt, setSeenAt] = useState<number | null>(null);
  const latestAt = state.history[0]?.finishedAt ?? null;

  useEffect(() => {
    if (latestAt === null || !latestRef.current) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]): void => {
        if (entry?.isIntersecting) {
          setSeenAt(latestAt);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(latestRef.current);
    return (): void => observer.disconnect();
  }, [latestAt]);

  return (
    <RecordDemo
      texts={texts}
      records={state.history}
      seenAt={seenAt}
      latestRef={latestRef}
      recapText={recapYear === null ? null : recapLine(texts.recap, recapYear)}
    />
  );
};

export default RecordDemoLogicLayer;
