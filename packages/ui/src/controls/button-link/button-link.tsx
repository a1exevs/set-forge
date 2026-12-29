import { AnchorHTMLAttributes, FC, PropsWithChildren } from 'react';

import classes from './button-link.module.css';
import buttonClasses from '../button/button.module.css';

/** Closed like the button: the look comes from the props and the `--button-*` properties. */
type Props = PropsWithChildren<
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style' | 'href'> & {
    href: string;
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md' | 'lg';
  }
>;

/** Leads somewhere and looks like a button; a plain link, so it works before or without scripts. */
const ButtonLink: FC<Props> = ({ children, variant = 'primary', size = 'md', ...props }) => (
  <a
    className={[buttonClasses.button, buttonClasses[variant], buttonClasses[size], classes[variant]].join(' ')}
    {...props}
  >
    {children}
  </a>
);

export default ButtonLink;
