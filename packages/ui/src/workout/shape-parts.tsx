import type { FC, PropsWithChildren } from 'react';

/** What is longer than the square of the drawing lies across it. */
export const Tilted: FC<PropsWithChildren> = ({ children }) => <g transform="rotate(45 80 80)">{children}</g>;

type AroundProps = PropsWithChildren<{ count: number; x: number; y: number }>;

/** The same part `count` times around a point. */
export const Around: FC<AroundProps> = ({ count, x, y, children }) =>
  Array.from({ length: count }, (_, index) => (
    <g key={index} transform={`rotate(${(360 / count) * index} ${x} ${y})`}>
      {children}
    </g>
  ));
