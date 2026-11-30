import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  type Modifier,
  type SensorDescriptor,
  type SensorOptions,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { FC, ReactNode } from 'react';

import type { SortableHandle } from './sortable-item';
import SortableItem from './sortable-item-logic-layer';

type Props = {
  itemIds: string[];
  disabled: boolean;
  className?: string;
  sensors: SensorDescriptor<SensorOptions>[];
  modifiers: Modifier[];
  announcements: Announcements;
  onDragEnd: (event: DragEndEvent) => void;
  renderItem: (id: string, index: number, handle: SortableHandle) => ReactNode;
};

const SortableList: FC<Props> = ({
  itemIds,
  disabled,
  className,
  sensors,
  modifiers,
  announcements,
  onDragEnd,
  renderItem,
}) => (
  <DndContext
    sensors={sensors}
    collisionDetection={closestCenter}
    modifiers={modifiers}
    accessibility={{ announcements, screenReaderInstructions: { draggable: '' } }}
    onDragEnd={onDragEnd}
  >
    <SortableContext items={itemIds} strategy={verticalListSortingStrategy} disabled={disabled}>
      <div className={className}>
        {itemIds.map((id: string, index: number) => (
          <SortableItem
            key={id}
            id={id}
            disabled={disabled}
            renderContent={(handle: SortableHandle): ReactNode => renderItem(id, index, handle)}
          />
        ))}
      </div>
    </SortableContext>
  </DndContext>
);

export default SortableList;
