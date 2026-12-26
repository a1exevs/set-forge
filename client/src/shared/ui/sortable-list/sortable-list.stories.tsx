import type { Meta, StoryObj } from '@storybook/react';
import { FC, ReactElement, ReactNode, useState } from 'react';

import { withFrame } from 'storybook-dir/showcase';

import type { SortableHandle } from './sortable-item';
import SortableList from './sortable-list-logic-layer';
import classes from './sortable-list.stories.module.css';

const meta: Meta<typeof SortableList> = {
  title: 'Shared/SortableList',
  component: SortableList,
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'A vertical list sorted by dragging each item by its handle, with a mouse or on a touch screen. ' +
          '`renderItem` places the handle; `onMove(from, to)` asks the caller to reorder.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = ['Bench Press', 'Overhead Press', 'Triceps Pushdown', 'Lateral Raise'];

type DemoProps = {
  disabled?: boolean;
};

const SortableListDemo: FC<DemoProps> = ({ disabled }) => {
  const [items, setItems] = useState<string[]>(ITEMS);

  const move = (from: number, to: number): void => {
    setItems(prev => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      if (moved !== undefined) {
        next.splice(to, 0, moved);
      }
      return next;
    });
  };

  return (
    <div className={classes.list}>
      <SortableList
        itemIds={items}
        onMove={move}
        disabled={disabled}
        renderItem={(id: string, _index: number, handle: SortableHandle): ReactNode => (
          <div className={classes.card}>
            <button
              type="button"
              ref={handle.ref}
              className={classes.handle}
              disabled={disabled}
              aria-label={`Drag ${id}`}
              {...handle.listeners}
            >
              ⋮⋮
            </button>
            {id}
          </div>
        )}
      />
    </div>
  );
};

/** Drag a card by its handle to another place. */
export const Default: Story = {
  render: (): ReactElement => <SortableListDemo />,
};

/** Disabled: the handles take no drag. */
export const Disabled: Story = {
  render: (): ReactElement => <SortableListDemo disabled />,
};
