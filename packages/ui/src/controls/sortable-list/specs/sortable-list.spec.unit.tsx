import type { DndContextProps, DragEndEvent } from '@dnd-kit/core';
import { act, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import type { SortableHandle } from '../sortable-item';
import SortableList from '../sortable-list-logic-layer';

const mockDragEnd: { handler?: (event: DragEndEvent) => void } = {};

// The real context, with its drop handler captured: a drop is sent to it directly, no pointer in jsdom
jest.mock('@dnd-kit/core', () => {
  const actual = jest.requireActual('@dnd-kit/core');
  return {
    ...actual,
    DndContext: (props: DndContextProps): ReactNode => {
      mockDragEnd.handler = props.onDragEnd;
      return <actual.DndContext {...props} />;
    },
  };
});

describe('SortableList', () => {
  const renderList = (disabled: boolean, onMove: jest.Mock = jest.fn()): jest.Mock => {
    const renderItem = jest.fn(
      (id: string, index: number, handle: SortableHandle): ReactNode => (
        <button type="button" ref={handle.ref} {...handle.listeners}>
          {`${index}:${id}`}
        </button>
      ),
    );
    render(<SortableList itemIds={['a', 'b', 'c']} onMove={onMove} renderItem={renderItem} disabled={disabled} />);
    return renderItem;
  };

  const drop = (activeId: string, overId: string | null): void => {
    const event = { active: { id: activeId }, over: overId === null ? null : { id: overId } } as DragEndEvent;
    act(() => mockDragEnd.handler?.(event));
  };

  it('renders every item in the given order with its index', () => {
    renderList(false);
    expect(screen.getAllByRole('button').map((button: HTMLElement) => button.textContent)).toEqual([
      '0:a',
      '1:b',
      '2:c',
    ]);
  });

  it('gives each handle its pointer listeners', () => {
    const renderItem = renderList(false);
    const handle = renderItem.mock.lastCall?.[2] as SortableHandle;
    expect(handle.listeners?.onPointerDown).toEqual(expect.any(Function));
    expect(handle.isDragging).toBe(false);
  });

  it('gives no listeners while disabled', () => {
    const renderItem = renderList(true);
    for (const call of renderItem.mock.calls) {
      expect((call[2] as SortableHandle).listeners).toBeUndefined();
    }
  });

  it('asks to move an item dropped onto another, by their indexes', () => {
    const onMove = jest.fn();
    renderList(false, onMove);

    drop('a', 'c');
    drop('c', 'b');

    expect(onMove.mock.calls).toEqual([
      [0, 2],
      [2, 1],
    ]);
  });

  it('asks nothing for a drop off the list or onto the item itself', () => {
    const onMove = jest.fn();
    renderList(false, onMove);

    drop('b', null);
    drop('b', 'b');

    expect(onMove).not.toHaveBeenCalled();
  });
});
