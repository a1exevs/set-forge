import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react';
import { ReactElement, ReactNode } from 'react';

import { withFrame } from 'storybook-dir/showcase';

import type { SortableHandle } from './sortable-item';
import SortableItem from './sortable-item-logic-layer';
import classes from './sortable-list.stories.module.scss';

const meta: Meta<typeof SortableItem> = {
  title: 'Shared/SortableItem',
  component: SortableItem,
  decorators: [withFrame],
  parameters: {
    docs: {
      description: {
        component:
          'One item of `SortableList`: it follows the drag and gives its content the handle to place. ' +
          'Rendered by the list; shown here alone in a list context.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const renderItem = (disabled: boolean): ReactElement => (
  <DndContext>
    <SortableContext items={['bench-press']}>
      <SortableItem
        id="bench-press"
        disabled={disabled}
        renderContent={(handle: SortableHandle): ReactNode => (
          <div className={classes.card}>
            <button
              type="button"
              ref={handle.ref}
              className={classes.handle}
              disabled={disabled}
              aria-label="Drag Bench Press"
              {...handle.listeners}
            >
              ⋮⋮
            </button>
            Bench Press
          </div>
        )}
      />
    </SortableContext>
  </DndContext>
);

/** An item with its handle, ready to drag. */
export const Default: Story = {
  render: (): ReactElement => renderItem(false),
};

/** Disabled: the handle takes no drag. */
export const Disabled: Story = {
  render: (): ReactElement => renderItem(true),
};
