import { Input } from '@headlessui/react';
import { Eye, EyeOff } from 'lucide-react';
import { ChangeEvent, FC } from 'react';

import classes from './password-field.module.css';
import IconButton from '../icon-button/icon-button';

type Props = {
  id?: string;
  name?: string;
  value: string;
  autoComplete?: string;
  disabled?: boolean;
  revealable?: boolean;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggleVisible: () => void;
};

const PasswordField: FC<Props> = ({
  id,
  name,
  value,
  autoComplete,
  disabled = false,
  revealable = true,
  showPasswordLabel,
  hidePasswordLabel,
  visible,
  onChange,
  onToggleVisible,
}) => (
  <div className={classes.field}>
    <Input
      id={id}
      name={name}
      className={revealable ? classes.input : `${classes.input} ${classes.plain}`}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>): void => onChange(e.target.value)}
      disabled={disabled}
    />
    {revealable && (
      <div className={classes.toggle}>
        <IconButton
          type="button"
          variant="ghost"
          shape="square"
          size="sm"
          onClick={onToggleVisible}
          disabled={disabled}
          aria-label={visible ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff size={18} strokeWidth={1.75} aria-hidden />
          ) : (
            <Eye size={18} strokeWidth={1.75} aria-hidden />
          )}
        </IconButton>
      </div>
    )}
  </div>
);

export default PasswordField;
