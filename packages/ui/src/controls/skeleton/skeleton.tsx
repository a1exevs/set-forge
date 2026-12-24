import { FC } from 'react';

import classes from './skeleton.module.css';
import { cssVars } from '../../lib/css-vars';

type Props = {
  /** `text` is a line of text, `rect` a block (a field, a button, a bar), `circle` an avatar or an icon. */
  variant?: 'text' | 'rect' | 'circle';
  /** Any CSS length; defaults to the full width (`text`, `rect`) or `1.5rem` (`circle`). */
  width?: string;
  /**
   * Any CSS length — give a text bone the line box of the text it stands in for (font size × line height), so the
   * content takes its place without moving. Defaults to `1.5rem` (`text`, `circle`) or `2.5rem` (`rect`).
   */
  height?: string;
  /**
   * A known text the bone takes the shape of: one bar per wrapped line, at any width, in the font of the parent —
   * for static copy whose line count changes with the screen. Overrides `variant`, `width` and `height`.
   */
  text?: string;
  /** The corner of a `rect`: `md` for a field or a card, `lg` for a large button or a bar. */
  radius?: 'md' | 'lg';
};

/** A placeholder bone with a calm pulse: hidden from assistive technology, so a loading is announced once, not per bone. */
const Skeleton: FC<Props> = ({
  variant = 'text',
  width = undefined,
  height = undefined,
  text = undefined,
  radius = 'md',
}) => {
  if (text !== undefined) {
    return <span aria-hidden className={classes.textShape} data-text={text} />;
  }

  const classNames: string = [
    classes.skeleton,
    classes[variant],
    variant === 'rect' && radius === 'lg' && classes.radiusLg,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      aria-hidden
      className={classNames}
      style={cssVars({ '--skeleton-width': width, '--skeleton-height': height })}
    />
  );
};

export default Skeleton;
