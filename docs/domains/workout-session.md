# Workout session

A workout session is one training run of a workout list. The list stays a template; the workout session is a
snapshot of its exercises that counts completed sets. Finished workout sessions form an immutable history.

## Glossary

- **Workout session** — one training run: `active` while training, `completed` once finished; never edited
  afterwards.
- **Session exercise** — a snapshot of an exercise of the list taken when the workout session starts; its
  `completedSets` is the progress.
- **Complete exercise** — a session exercise that needs no more sets; the condition is `exercise-complete`.
- **History** — the user's completed workout sessions.
- **Resync** — re-snapshot an active workout session from its list after the list was edited, keeping progress where
  the exercise still exists.
- **Discard** — drop an active workout session without saving it to history.
- **Forged item** — what a completed workout session leaves: an item in a metal, finished and stamped, unfinished, or
  only an ingot, by the share of the logged sets. 20 items in 8 metals make 160 different ones.
- **Year recap** — the figures of one calendar year of history, counted in the time zone of the user's device.

## Invariants

Each id is proven by the tests tagged `// @invariant workout-session/<id>`; `npm run lint:root` checks them.

| Id | Invariant |
|---|---|
| one-active-per-list | At most one active workout session per workout list; starting again returns the active one |
| snapshot-at-start | A workout session snapshots the list at start; later list edits don't change it until resync |
| exercise-complete | An exercise is complete when `completedSets >= sets` and it has sets — the same rule on server and client |
| progress-capped | Progress never exceeds the planned sets; the last set auto-finishes the workout session |
| resync-keeps-progress | Resync keeps progress per source exercise (clamped to the new sets) and never finishes the workout session itself |
| discard-not-in-history | Discard hard-deletes an active workout session; it never reaches history |
| history-completed-only | History holds completed workout sessions only, newest first, with a stable tiebreaker |
| list-delete-discards-active | Deleting a list discards its active workout session in the same transaction; completed workout sessions stay in history without the list |
| finish-on-entry-if-complete | Entering an already complete active workout session (after resync) finishes it once |
| recap-completed-only | A year recap counts only completed workout sessions that started in the covered year, by the device's local time; active and discarded ones never count |
| recap-coldest-zone | The coldest zone of a year recap is every strength group with the fewest sets, not one of them picked by order; when every group has as many sets, none is the coldest |
| recap-hottest-zone | The hottest zone of a year recap is every strength group with the most sets, and groups with as many sets are heated alike; when every group has as many sets, the recap says the load was even |
| recap-window | The year recap is open from 15 December to 15 January by the device's date; in December it covers the running year, in January the whole previous one |
| forged-item-of-its-own | The forged item follows from the user and the place of the workout session in the history, so it is the same on every device and for old ones too; all planned sets give a finished item with a stamp, half of them an unfinished one, fewer an ingot, none nothing; the place is taken in any case |
| forged-items-without-repeats | Every 20 workout sessions in a row, counted from the first, are given all 20 items, finished or not; 160 forge no item twice in the same metal, then it starts over |
| optimistic-no-rewind | A slow progress response never rewinds optimistic progress — ❌ review (the merge keeps the higher `completedSets`, no test) |

## Flows

### Training

1. Opening a list shows a preview; a workout session is created only on **Start workout**, never on mount.
2. A double tap on an exercise logs a set optimistically; requests are serialized and the server finishes the workout
   session on the last set.
3. Early finish asks: **Finish** (save to history), **Discard** (drop, back to preview) or **Cancel**; the dialog
   stays open until Finish or Discard answers, and on an error.
4. Coming back to a list with an active workout session resumes training; after completion a new start creates a new
   workout session.

### The forged item

1. Once the server has answered that the workout session is completed, its item is forged on the screen: an ingot,
   three strikes, a stamp, then the name, the metal, the logged sets, the lifted weight and the time.
2. A touch or a key shows the result at once; reduced motion starts from the result.
3. The forging stops at the stage the logged sets have earned; only a finished item is stamped.
4. The history shows the piece of every workout session, or an empty anvil when nothing was forged.

### Editing a list during a workout session

Saving a list that has an active workout session asks whether to also update it: **Update workout** saves and
resyncs, **Keep workout** saves only, **Cancel** saves nothing. The dialog stays open until the save answers, and on
an error.

### Year recap

1. Inside the window the client asks the server for the recap of the covered year, sending the device's time zone.
2. The server counts every figure from the history of that year in that zone: the full version from three workout
   sessions, a starter version for one or two, nothing below. A figure without data comes back empty and its slide is
   skipped.
3. Outside the window the page says the recap is not available and asks for nothing; a year without workout
   sessions shows that there is nothing to sum up yet.
4. The user pages the slides themselves — tap right or left, the arrow keys — and leaves by the close button or
   Escape, back to where they came from. The slides follow the app theme, and reduced motion stills the sparks, the
   count-ups, the charts and the transitions. The playful comparisons follow the interface language.
5. The last slide's card is saved on the device or handed to the device's share menu as an image in the theme on
   screen, without any identifier of the account; making and saving the image never reaches the server.
6. During the window a recap with something to show is offered on Home by a banner, which the user can close on the
   device until the next window, and at the top of Profile; snow falls behind the signed-in screens, not on the recap,
   the sign-in forms or the legal pages, and not under reduced motion.
7. Finishing a workout session refreshes the recap together with the history.

## Map

| Part | Code |
|---|---|
| Client entities | `client/src/entities/forged-item` · `client/src/entities/workout-session` · `client/src/entities/workout-session-exercise` · `packages/ui/src/workout` |
| Screens | `client/src/pages/workout-mode` · `client/src/pages/history` · `client/src/pages/recap` |
| Widgets | `client/src/widgets/holiday-snow` |
| Server module (endpoints, rules) | `server/src/workout-sessions` |
| Server rules | `server/src/workout-sessions/workout-sessions.service.ts` · `server/src/workout-sessions/year-recap` |
| Models | `server/src/workout-sessions/workout-session.model.ts` · `server/src/workout-sessions/workout-session-exercise.model.ts` |
| HTTP contract | `server/src/workout-sessions/workout-sessions.controller.ts` (Swagger) |

## Related

- [Workout list](workout-list.md) — the template a workout session is taken from.
