---
description: Testing — the test levels and what each one sees, the lowest level that proves a behavior, where tests live, which checks run in an iteration and which once before review
paths:
  - "client/src/**/specs/**"
  - "packages/ui/src/**/specs/**"
  - "client/tests/**"
  - "server/src/**/*.spec.ts"
  - "server/test/**"
  - "scripts/specs/**"
  - "client/scripts/specs/**"
---

# Testing

A behavior is proven once, at the lowest level that can see it: a higher level costs minutes and Docker, and a
second test of the same thing has to be kept in step with the first.

## Levels

| Level | Sees | Lives in | Command |
|---|---|---|---|
| Client unit | a function, a hook, a store; what a component or a page renders and calls in jsdom, its requests mocked | `specs/` next to the code, `*.spec.unit.ts(x)` | `npm run client:test:unit` |
| Client visual | how every state of a component or a page looks and what it exposes to assistive technology — its roles, names and states, its color contrast in both themes; that states which replace each other keep their place | the stories and the measurements across them ([storybook](storybook.md)) | `npm run client:test:visual` |
| Client e2e | a flow through the built client, the API and the database: navigation, the session, what survives a reload | `client/tests/e2e/tests/`, `*.spec.e2e.ts` | `npm run client:test:e2e` |
| Server unit | a DTO, a controller or a service alone, its neighbours mocked | `*.spec.ts` next to the file | `npm run server:test:unit` |
| Server e2e | the API over a real database: guards, filters, transactions, concurrency | `server/test/e2e/`, `*.e2e-spec.ts` | `npm run server:test:e2e` |
| API collection | the requests a tester would send, against a running API | `server/test/api/` | `npm run server:test:api` |
| Scripts | a repository script as a function | `scripts/specs/` · `client/scripts/specs/`, `*.spec.ts` | `npm run test:scripts` · `npm run client:test:unit` (its last step) |
| Public site build | what crawlers, link previews and a visitor without scripts find in the built page, the script budget | `landing/scripts/` | `npm run landing:build` then `npm run landing:check:build` |
| Lint rules | an ESLint rule of the shared config | `packages/eslint-config/` | `npm run eslint-config:test` |

`npm run client:test` runs every client level — unit, visual, e2e.

## Choosing the level

A behavior — an acceptance criterion, an invariant, a fixed bug — is covered at the lowest level of the table that
sees it, and only there:

- a rule that lives in one function, hook, store or service → a unit test of it;
- what a state of a component or a page shows or exposes → a story of that state; the visual check is its test;
- the wiring of a page — which request it sends, where it navigates, what it shows on an error — → a client unit
  test with the requests mocked;
- what only the real server, database or browser can show — a cookie, a redirect after login, data after a
  reload — → e2e: the server's when the API alone shows it, the client's when it takes the screen;
- an invariant carries its tag ([domain-docs](domain-docs.md)) on the test of that level.

A behavior no test can see (a look judged by eye, a third-party screen) is checked by hand and named as such where
the work is planned.

## Client tests

- `specs/` holds only tests and `test-utils`; tests that render the whole app through the router live in
  `app/router/specs/`.
- A test takes the mocks of a module it mocks with `jest.requireMock`; nothing is exported for tests
  ([fsd-architecture](fsd-architecture.md) §5).
- An e2e test seeds its state through `client/tests/seed/seed-state.ts` — the states the verification stand starts
  in.

## Server tests

- DTO: `<dto-name>.spec.ts` for every Request, Response and Query DTO. Request / Query — `validateDto` from
  `@test/unit/helpers`: the happy path and the key validation errors. Response — `checkForApiProperties(dto, Class)`,
  see `server/src/auth/dto/authentication.response.spec.ts`.
- Controller: `*.controller.spec.ts` — the service mocked; the delegation and the `userId` scoping asserted.
- Service: `*.service.spec.ts` — `@InjectModel` / `@InjectConnection` mocked; the happy path and the exceptions.
- E2E for what crosses the modules: `server/test/e2e/`.

## API collection

`server/test/api/set-forge.postman_collection.json`, run by newman:
`npm run server:test:api -- --env-var baseUrl=<API origin>/api/1.0`. A new or changed endpoint updates it.

- Folder `api` runs in CI in order against an empty database, so it creates everything it needs: the user comes
  from `{{email}}` (generated per run) and `{{password}}`. Its subfolders mirror the controller modules.
- Folder `manual` holds what needs a person (the captcha); its description is the walk.

## Checks

Fast checks run in every iteration of the work, heavy ones once, when the change is complete and before its review.

| Touched | Every iteration | Once before review |
|---|---|---|
| `client/` | `npm run client:lint` · `npm run client:test:unit` | `npm run client:test` |
| how a component or a page looks — its markup, styles or stories, `client/.storybook/` | `npm run client:test:visual -- --grep <story>` for the touched stories ([storybook](storybook.md) Visual check) | — (the row above) |
| `landing/` | `npm run landing:lint` · `npm run landing:test:unit` | `npm run landing:build` · `npm run landing:check:build` · `npm run client:test:e2e` |
| `server/` | `npm run server:lint` · `npm run server:test:unit` | `npm run server:test:e2e` · `npm run client:test:e2e` |
| an endpoint added or changed | — | `npm run server:test:api` against a verification stand |
| `scripts/`, `docs/`, root configs | `npm run lint:root` · `npm run test:scripts` | — |
| `packages/eslint-config/` | `npm run lint:root` · `npm run eslint-config:test` | `npm run client:lint` · `npm run server:lint` |
| `.claude/rules/` | `npm run client:lint` | — |

The heavy checks need Docker.

## Related

- [storybook](storybook.md) — the stories and the visual check with its two references.
- [domain-docs](domain-docs.md) — invariants and the tests tagged with them.
- [server-api](server-api.md) — what the server tests assert: the envelope, the error codes, the DTOs.

## Enforcement

| Rule | Checked by |
|---|---|
| Client tests in a `specs/` folder next to the code; `specs/` holds only tests and `test-utils` | `npm run client:lint` · `client/scripts/check-structure.ts` |
| Client unit tests pass | `npm run client:test:unit` |
| Client e2e tests pass | `npm run client:test:e2e` |
| DTO, controller and service specs pass | `npm run server:test:unit` |
| Server e2e tests pass | `npm run server:test:e2e` |
| The API collection passes against an empty database | `npm run server:test:api` · CI job `server-api` (`.github/workflows/e2e-tests.yml`) |
| A spec for every DTO, controller and service; the API collection updated with its endpoint | ❌ review |
| Each behavior proven at the lowest level that sees it, once | ❌ review |
