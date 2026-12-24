'use client';

import { useSortable } from '@dnd-kit/sortable';
import { FC, ReactNode } from 'react';

import SortableItem, { type SortableHandle } from './sortable-item';

type Props = {
  id: string;
  disabled: boolean;
  renderContent: (handle: SortableHandle) => ReactNode;
};

const SortableItemLogicLayer: FC<Props> = ({ id, disabled, renderContent }) => {
  const { setNodeRef, setActivatorNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  });

  return (
    <SortableItem
      nodeRef={setNodeRef}
      transform={transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined}
      transition={transition ?? undefined}
      handle={{ ref: setActivatorNodeRef, listeners: disabled ? undefined : listeners, isDragging }}
      renderContent={renderContent}
    />
  );
};

export default SortableItemLogicLayer;
