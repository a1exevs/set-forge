import { moveButtonId, moveExercise } from '../move-exercise';

describe('move exercise', () => {
  const items = ['a', 'b', 'c', 'd'];

  it('moves an item up by one', () => {
    expect(moveExercise(items, 2, 1)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('moves an item down by one', () => {
    expect(moveExercise(items, 1, 2)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('moves an item across several places, the rest keeping their order', () => {
    expect(moveExercise(items, 0, 3)).toEqual(['b', 'c', 'd', 'a']);
    expect(moveExercise(items, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  });

  it('leaves the list as it is for no move or an index out of range', () => {
    expect(moveExercise(items, 1, 1)).toBe(items);
    expect(moveExercise(items, 0, -1)).toBe(items);
    expect(moveExercise(items, 3, 4)).toBe(items);
    expect(moveExercise(items, -1, 0)).toBe(items);
  });

  it('never changes the given list', () => {
    const given = [...items];
    moveExercise(given, 0, 2);
    expect(given).toEqual(items);
  });

  it('builds the id of a move button by exercise and direction', () => {
    expect(moveButtonId('ex-1', 'up')).toBe('move-up-ex-1');
    expect(moveButtonId('ex-1', 'down')).toBe('move-down-ex-1');
  });
});
