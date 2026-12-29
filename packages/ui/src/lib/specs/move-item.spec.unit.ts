import { moveItem } from '../move-item';

describe('moveItem', () => {
  const items = ['a', 'b', 'c', 'd'];

  it('moves an item up by one', () => {
    expect(moveItem(items, 2, 1)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('moves an item down by one', () => {
    expect(moveItem(items, 1, 2)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('moves an item across several places, the rest keeping their order', () => {
    expect(moveItem(items, 0, 3)).toEqual(['b', 'c', 'd', 'a']);
    expect(moveItem(items, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  });

  it('leaves the list as it is for no move or an index out of range', () => {
    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, 0, -1)).toBe(items);
    expect(moveItem(items, 3, 4)).toBe(items);
    expect(moveItem(items, -1, 0)).toBe(items);
  });

  it('never changes the given list', () => {
    const given = [...items];
    moveItem(given, 0, 2);
    expect(given).toEqual(items);
  });
});
