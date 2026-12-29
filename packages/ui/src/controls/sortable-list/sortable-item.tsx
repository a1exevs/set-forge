import type { DraggableSyntheticListeners } from '@dnd-kit/core';
import { FC, ReactNode } from 'react';

import classes from './sortable-list.module.css';
import { cssVars } from '../../lib/css-vars';

/** What an item's drag handle takes: its element, the pointer listeners (none while disabled) and the drag state. */
export type SortableHandle = {
  ref: (element: HTMLElement | null) => void;
  listeners: DraggableSyntheticListeners;
  isDragging: boolean;
};

type Props = {
  nodeRef: (element: HTMLElement | null) => void;
  /** The CSS transform and transition of the item while the list is sorted. */
  transform?: string;
  transition?: string;
  handle: SortableHandle;
  renderContent: (handle: SortableHandle) => ReactNode;
};

const SortableItem: FC<Props> = ({ nodeRef, transform, transition, handle, renderContent }) => (
  <div
    ref={nodeRef}
    className={`${classes.item} ${handle.isDragging ? classes.dragging : ''}`}
    data-dragging={handle.isDragging || undefined}
    style={cssVars({ '--sortable-transform': transform, '--sortable-transition': transition })}
  >
    {renderContent(handle)}
  </div>
);

export default SortableItem;
