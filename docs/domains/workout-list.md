# Workout list

A workout list is a user's reusable training template: an ordered set of exercises with weight, reps and sets. It
holds no progress — that belongs to a workout session. Lists can be exported to a JSON file and imported back.

## Glossary

- **Workout list** — a named template owned by one user.
- **Exercise** — a template row of a list: name, muscle group, weight, reps, sets; no progress.
- **Export file** — JSON with every list of the user, without ids and progress; the import format (a legacy
  localStorage array is accepted too).

## Invariants

Each id is proven by the tests tagged `// @invariant workout-list/<id>`; `npm run lint:root` checks them.

| Id | Invariant |
|---|---|
| owner-only | A foreign list is "not found" (the scoping itself: `session/user-scoped`) |
| at-least-one-exercise | A list has at least one exercise on create and update |
| update-keeps-ids | Update keeps exercise ids (resync matches them), adds new ones, drops removed ones; order follows the array |
| delete-cascades | Deleting a list deletes its exercises in one transaction (the active workout session: `workout-session/list-delete-discards-active`) |
| export-import | Export carries no ids and no progress; import creates all lists in one transaction |
| form-validation | The client form stops a submit with an empty name, no exercises or invalid numbers |
| muscle-group-key | A muscle group is stored, sent and exported by its key; only its label follows the interface language |

## Flows

### Manage lists (Home)

1. Home shows the user's lists; **Edit** opens the editor, **Delete** asks for confirmation and deletes the list from
   inside it, then drops the cached workout sessions of that list.
2. **Export** downloads all lists; **Import** reads a file, asks for confirmation and adds the lists from inside it.
   Bad files and API errors show a toast in the chosen language, the page stays.
3. A confirmation stays open until its request answers, and on an error too — a retry or Cancel, never a second
   list or import from a double press.

### Create / edit

The same form creates and edits a list; while it is saved the form is locked. Exercises are reordered by up / down
buttons or by dragging a handle; the order, like any edit, is saved only with the list. A save the server rejects
shows each field error under its field (a list or an exercise field), the rest in a toast. Editing a list with an
active workout session asks about resync — see
[workout session](workout-session.md#editing-a-list-during-a-workout-session).

## Map

| Part | Code |
|---|---|
| Client entities | `client/src/entities/workout-list` · `client/src/entities/workout-exercise` · `packages/ui/src/workout` |
| Screens | `client/src/pages/home` · `client/src/pages/create-workout` · `client/src/pages/edit-workout` |
| Form | `client/src/widgets/workout-list-form` |
| Server module (endpoints, rules) | `server/src/workout-lists` |
| Server rules | `server/src/workout-lists/workout-lists.service.ts` |
| Models | `server/src/workout-lists/workout-list.model.ts` · `server/src/workout-lists/workout-exercise.model.ts` |
| HTTP contract | `server/src/workout-lists/workout-lists.controller.ts` (Swagger) |

## Related

- [Workout session](workout-session.md) — training runs taken from a list.
