---
name: stand
description: Start, list, restart and stop the verification stand — the app with its own throwaway database on the ports of a free slot, in a chosen preset of data — for a check by hand or by an agent. Use when the user asks to bring the app up for a check ("подними стенд", "start a stand with history"), to see what is running, to restart or stop a stand, when another skill needs a stand, or runs /stand.
argument-hint: "[start [<preset>] | list | restart [<slot>] | stop [<slot>]]"
---

# stand

The verification stand is the e2e stack kept running: its own throwaway MySQL, Nest and Vite on the ports of a free
slot (API `5300+k`, client `5400+k`), so it never touches the user's dev servers (5000 / 5173), their `mysql-dev`,
another session's stand or an e2e run, which takes a slot of the same registry. Code: `client/tests/stand/`.
Docker is the only prerequisite (`/setup`).

The action is `$1`: `start` (the default), `list`, `restart` or `stop`. Every command runs in the checkout whose
code the stand must show — the task's checkout (`/branches` §2) when there is a task, else the current one.

## 1. Start

1. Pick the preset (§2): the one named in `$2`, else the one the check needs; say which and why in a line.
2. Run in the background (Bash `run_in_background`): `npm run client:stand -- --preset=<name>`.
3. Wait for the line `[stand] Ready: <client url> (API <url>, slot <k>, preset "<name>").`; the preset's notes — the
   login — follow it. No `Ready` line → report the last lines of the output instead; when every slot is busy the
   output names each holder.
4. Reply with the client URL, the API URL, the slot, the preset and the login. The server log is the output of the
   background task. A check on the screen opens the client URL in the Browser pane (`preview_start` with `url`).

The API is built once, at start: a change in `server/` reaches the stand only through a restart (§4). Client changes
reach the open page by themselves (Vite).

## 2. Presets

The state the stand starts in, built through the public API (`client/tests/stand/stand-presets.ts`, on the states of
`client/tests/seed/seed-state.ts` that the e2e tests seed too):

| Preset | State |
|---|---|
| `empty` | no users — for flows that start at registration |
| `user` (the default) | a registered user without data |
| `data` | a registered user with two lists and one completed workout session |
| `active-session` | `data` plus an active workout session of the first list with one set logged |
| `history` | `data` plus enough completed workout sessions for a second page of history |
| `reconsent` | the `user` user with every accepted document version one below the current — the re-consent gate after login |
| `rate-limit` | the `user` user and a server with the production limit of sign-in attempts |

A check that needs another state gets a preset there, in the same change — never a state made by hand on a running
stand.

## 3. List

`npm run client:stand:stop -- --list` prints every holder of a slot, of every checkout: the slot, the URLs, the
branch, the checkout, the preset and the pid; an e2e run and a holder that is gone are marked as such. Reply with
those lines as a table.

## 4. Restart

1. The stand: the one in slot `$2`, else the only stand of this checkout; several and none named → ask which.
   Its slot and preset come from the list (§3).
2. Stop it (§5 step 2) and wait for `Slot <k> is free.`
3. Start it with the same preset (§1). A start takes the first free slot, so the stand comes back on its slot unless
   a lower one was freed meanwhile — reply with the slot of the `Ready` line and say so when it moved.

## 5. Stop

1. A stand is stopped on the user's word: `/stand stop` is that word for the stands of this checkout, a slot named
   in `$2` for that one. A skill that started a stand for a check of its own stops it by its own steps; a stand
   left running for the user is never stopped without their word.
2. `npm run client:stand:stop` — every stand of this checkout; `-- --slot=<k>` — that slot, of any checkout. A
   stand of another checkout is stopped only when the user named its slot.
3. The stand stops Nest, Vite and its MySQL itself; one that died or was killed is cleaned up by the same command
   (its orphans on the slot's ports, its container). Confirm with the line `Slot <k> is free.` and reply with it.

## 6. Checks on the API

- Every route is under `<API url>/api/1.0`. A session: `POST /api/1.0/auth/login` with the preset's login gives
  `accessToken` and sets the session cookie; a request needs both — `Authorization: Bearer <token>` and the cookie
  (`curl -c <jar>` at login, `-b <jar>` after).
- The contract — request and response shapes — is the stand's Swagger: `/api/docs`, as JSON `/api/docs-json`.
- Requests go through `curl` or `node -e "fetch(…)"`; record each as method, path, the essential body and what came
  back.
- The stand trusts one proxy hop, so a request may carry `X-Forwarded-For` to act from another address.
