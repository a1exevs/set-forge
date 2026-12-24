export type MoveDirection = 'up' | 'down';

/** The DOM id of an exercise's move button: the form refocuses it after a move. */
export function moveButtonId(tempId: string, direction: MoveDirection): string {
  return `move-${direction}-${tempId}`;
}
