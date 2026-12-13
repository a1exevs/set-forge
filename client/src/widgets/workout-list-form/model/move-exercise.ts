export type MoveDirection = 'up' | 'down';

/** The list with the item at `from` placed at `to`; an index out of range or no move returns the same list. */
export function moveExercise<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) {
    return items;
  }
  next.splice(to, 0, moved);
  return next;
}

/** The DOM id of an exercise's move button: the form refocuses it after a move. */
export function moveButtonId(tempId: string, direction: MoveDirection): string {
  return `move-${direction}-${tempId}`;
}
