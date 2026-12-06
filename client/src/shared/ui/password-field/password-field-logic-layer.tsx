import { FC, useState } from 'react';

import PasswordField from './password-field';

type Props = {
  id?: string;
  name?: string;
  value: string;
  autoComplete?: string;
  disabled?: boolean;
  revealable?: boolean;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  onChange: (value: string) => void;
};

const PasswordFieldLogicLayer: FC<Props> = ({
  id,
  name,
  value,
  autoComplete,
  disabled = false,
  revealable = true,
  showPasswordLabel,
  hidePasswordLabel,
  onChange,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <PasswordField
      id={id}
      name={name}
      value={value}
      autoComplete={autoComplete}
      disabled={disabled}
      revealable={revealable}
      showPasswordLabel={showPasswordLabel}
      hidePasswordLabel={hidePasswordLabel}
      visible={revealable && visible}
      onChange={onChange}
      onToggleVisible={(): void => setVisible(v => !v)}
    />
  );
};

export default PasswordFieldLogicLayer;
