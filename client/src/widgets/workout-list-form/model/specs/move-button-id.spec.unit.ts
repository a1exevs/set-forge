import { moveButtonId } from '../move-button-id';

describe('moveButtonId', () => {
  it('builds the id of a move button by exercise and direction', () => {
    expect(moveButtonId('ex-1', 'up')).toBe('move-up-ex-1');
    expect(moveButtonId('ex-1', 'down')).toBe('move-down-ex-1');
  });
});
