import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import type { SortableHandle } from '../sortable-item';
import SortableList from '../sortable-list-logic-layer';

describe('SortableList', () => {
  const renderList = (disabled: boolean): jest.Mock => {
    const renderItem = jest.fn(
      (id: string, index: number, handle: SortableHandle): ReactNode => (
        <button type="button" ref={handle.ref} {...handle.listeners}>
          {`${index}:${id}`}
        </button>
      ),
    );
    render(<SortableList itemIds={['a', 'b', 'c']} onMove={jest.fn()} renderItem={renderItem} disabled={disabled} />);
    return renderItem;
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
});
