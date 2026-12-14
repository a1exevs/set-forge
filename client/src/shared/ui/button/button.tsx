import { Button as HeadlessButton } from '@headlessui/react';
import { LoaderCircle } from 'lucide-react';
import { ButtonHTMLAttributes, FC, MouseEvent, PropsWithChildren } from 'react';

import type { Progress } from '@shared/lib';

import classes from './button.module.css';
import progressClasses from '../styles/action-progress.module.css';

type Props = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'danger' | 'accent';
    size?: 'sm' | 'md' | 'lg';
    /** Ignores presses while not `idle`; `shown` swaps the label for an indicator, `locked` looks disabled. */
    progress?: Progress;
  }
>;

const Button: FC<Props> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = undefined,
  progress = 'idle',
  onClick,
  ...props
}) => {
  const classNames: string = [classes.button, classes[variant], classes[size], className].filter(Boolean).join(' ');
  const inFlight = progress !== 'idle';

  return (
    <HeadlessButton
      className={classNames}
      {...props}
      aria-disabled={inFlight || props['aria-disabled']}
      aria-busy={inFlight || undefined}
      data-progress={inFlight ? progress : undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>): void => {
        // Not `disabled`: the button keeps its look and focus; a press in flight (a submit too) does nothing.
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

export default Button;
