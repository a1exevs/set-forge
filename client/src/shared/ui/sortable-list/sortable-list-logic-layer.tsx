import {
  type Announcements,
  type DragEndEvent,
  type Modifier,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { FC, ReactNode } from 'react';

import type { SortableHandle } from './sortable-item';
import SortableList from './sortable-list';

type Props = {
  /** The ids of the items in their order; each is rendered by `renderItem`. */
  itemIds: string[];
  /** A drop of the item at `from` onto the place of the item at `to`; the caller reorders. */
  onMove: (from: number, to: number) => void;
  renderItem: (id: string, index: number, handle: SortableHandle) => ReactNode;
  disabled?: boolean;
  className?: string;
};

const SortableListLogicLayer: FC<Props> = ({ itemIds, onMove, renderItem, disabled = false, className }) => {
  // A few pixels before a drag starts: a tap on the handle stays a tap
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const lockToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 });

  // No live announcements: the list knows no interface language; it offers a pointer drag only
  const silentAnnouncements: Announcements = {
    onDragStart: (): undefined => undefined,
    onDragOver: (): undefined => undefined,
    onDragEnd: (): undefined => undefined,
    onDragCancel: (): undefined => undefined,
  };

  const handleDragEnd = ({ active, over }: DragEndEvent): void => {
    const from = itemIds.indexOf(String(active.id));
    const to = over ? itemIds.indexOf(String(over.id)) : -1;
    if (from >= 0 && to >= 0 && from !== to) {
      onMove(from, to);
    }
  };

  return (
    <SortableList
      itemIds={itemIds}
      disabled={disabled}
      className={className}
      sensors={sensors}
      modifiers={[lockToVerticalAxis]}
      announcements={silentAnnouncements}
      onDragEnd={handleDragEnd}
      renderItem={renderItem}
    />
  );
};

export default SortableListLogicLayer;
