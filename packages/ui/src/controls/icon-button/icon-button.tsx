import { Button as HeadlessButton } from '@headlessui/react';
import { LoaderCircle } from 'lucide-react';
import { ButtonHTMLAttributes, ElementType, FC, MouseEvent, PropsWithChildren } from 'react';

import classes from './icon-button.module.css';
import type { Progress } from '../../lib/progress';
import progressClasses from '../../styles/action-progress.module.css';

type CommonProps = PropsWithChildren<{
  /** `inherit` takes the colour of its parent, the ghost's surface otherwise. */
  variant?: 'ghost' | 'primary' | 'inherit';
  shape?: 'square' | 'circle';
  size?: 'sm' | 'md' | 'lg';
  /** Ignores presses while not `idle`; `shown` swaps the icon for an indicator, `locked` looks disabled. */
  progress?: Progress;
}>;

// Closed to outside classes and inline styles: the look comes from the props and the `--icon-button-*` properties.
type AsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> & {
    as?: 'button';
    to?: never;
  };

type AsLinkProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className' | 'style'> & {
    as: ElementType;
    to: string;
  };

type Props = AsButtonProps | AsLinkProps;

const IconButton: FC<Props> = props => {
  const {
    as = 'button',
    children,
    variant = 'ghost',
    shape = 'square',
    size = 'md',
    progress = 'idle',
    onClick,
    ...rest
  } = props;

  const type = as === 'button' ? ((props as AsButtonProps).type ?? 'button') : undefined;
  const { type: _type, ...headlessRest } = rest as AsButtonProps;
  const inFlight = progress !== 'idle';

  const classNames: string = [classes.iconButton, classes[variant], classes[shape], classes[size]].join(' ');

  return (
    <HeadlessButton
      as={as}
      type={type}
      className={classNames}
      {...headlessRest}
      aria-disabled={inFlight || headlessRest['aria-disabled']}
      aria-busy={inFlight || undefined}
      data-progress={inFlight ? progress : undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>): void => {
        // Not `disabled`: the button keeps its look and focus; a press in flight does nothing.
        if (inFlight) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      <span className={progressClasses.label}>{children}</span>
      {progress === 'shown' && (
        <span className={progressClasses.indicator}>
          <LoaderCircle aria-hidden />
        </span>
      )}
    </HeadlessButton>
  );
};

export default IconButton;
