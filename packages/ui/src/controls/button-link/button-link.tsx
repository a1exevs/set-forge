import { AnchorHTMLAttributes, ElementType, FC, PropsWithChildren } from 'react';

import classes from './button-link.module.css';
import buttonClasses from '../button/button.module.css';

/** Closed like the button: the look comes from the props and the `--button-*` properties. */
type CommonProps = PropsWithChildren<
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style' | 'href'> & {
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md' | 'lg';
    /** Takes the whole width of its parent. */
    fullWidth?: boolean;
  }
>;

type Props = CommonProps &
  (
    | { href: string; as?: 'a'; to?: never }
    /** The link of a router, which takes the address as `to`. */
    | { as: ElementType; to: string; href?: never }
  );

/** Leads somewhere and looks like a button; a plain link by default, so it works before or without scripts. */
const ButtonLink: FC<Props> = ({
  as: Tag = 'a',
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  ...props
}) => (
  <Tag
    className={[
      buttonClasses.button,
      buttonClasses[variant],
      buttonClasses[size],
      classes[variant],
      fullWidth ? buttonClasses.fullWidth : '',
    ].join(' ')}
    {...props}
  >
    {children}
  </Tag>
);

export default ButtonLink;
