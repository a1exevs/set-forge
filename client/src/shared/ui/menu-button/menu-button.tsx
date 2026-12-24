import { MenuButton as HeadlessMenuButton, Menu, MenuItem, MenuItems } from '@headlessui/react';
import { EllipsisVertical } from 'lucide-react';
import { FC, JSX } from 'react';

import classes from './menu-button.module.css';

export type MenuButtonItem = { id: string; label: string; onClick: () => void };

type Props = {
  items: MenuButtonItem[];
  ariaLabel: string;
};

const MenuButton: FC<Props> = ({ items, ariaLabel }) => {
  return (
    <Menu>
      <HeadlessMenuButton className={classes.trigger} aria-label={ariaLabel}>
        <EllipsisVertical className={classes.icon} size={20} strokeWidth={2} aria-hidden />
      </HeadlessMenuButton>
      <MenuItems anchor="bottom start" className={classes.items}>
        {items.map((item: MenuButtonItem) => (
          <MenuItem key={item.id}>
            {({ close }): JSX.Element => (
              <button
                type="button"
                className={classes.item}
                onClick={(): void => {
                  item.onClick();
                  close();
                }}
              >
                {item.label}
              </button>
            )}
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
};

export default MenuButton;
