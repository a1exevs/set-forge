---
description: NestJS API conventions — envelope, errors by code, Swagger, DTO, thin controllers
paths:
  - "server/**"
---

# Server API

Conventions for the NestJS API: response envelope, errors by code, Swagger, DTOs, thin controllers.

## Response envelope

- Global prefix: `api/1.0`.
- Every response leaves in `CommonResponse` `{ data, messages, fieldsErrors, resultCode }`: `ResponseInterceptor`
  and `HttpExceptionFilter` are bound globally in `server/src/bootstrap/configure-app.ts`, never per controller.
  Only the health check answers its own body (`@SkipEnvelope()`).
- Document success in Swagger with `@ApiResult` (`server/src/common/decorators/api-result.decorator.ts`) —
  `CommonResponse` schema + typed `data`.
- Document each error status with `@ApiErrorResult` (`server/src/common/decorators/api-error-result.decorator.ts`):
  text from `Docs.*` and the named cases the endpoint really answers, each a list of codes (with params and field) —
  the example is built from the catalogue. `ApiErrorCases` holds the shared ones (401 of the guards, 404).

## Errors by code

The client shows an error in the user's language by its code, so every error carries one.

- The code is a key of `ErrorMessages` (`server/src/common/constants/error-messages.ts`), its value the English
  text with named `{param}` placeholders. A new error is a new key there.
- Throw `AppException.of(status, code, params)` (`server/src/common/exceptions/app.exception.ts`); an internal
  failure behind it goes as `cause` — logged, never sent. A bare Nest exception gets the code of its status.
- Validation: every class-validator decorator takes `validationError(code, params)` from `@common/utils`;
  `ValidationPipe` turns each failed constraint into an item whose `field` is the dotted path (`exercises.0.name`).
- `fieldsErrors` holds the items `{ code, params, field?, message }`, `messages` their texts ("field - text").
- An error that tells the client what to do next carries its `resultCode` in `AppException` (the captcha demand of
  the login: `ResultCodes.NEED_CAPTCHA_AUTHORIZATION`), thrown by the service like any other error.

## Swagger per endpoint

Reference: `server/src/workout-lists/workout-lists.controller.ts`.

1. `@ApiTags(Docs.<CONTROLLER>)` on the class
2. `@ApiOperation({ summary: Docs.<ENDPOINT> })`
3. `@ApiBody({ type: X.Swagger.XDto })` for request body
4. `@ApiResult({ status, type: X.Swagger.XDto, description: Docs.<SUCCESS> })` for each success status (200 and 201
   when both apply)
5. `@ApiResult({ nullable: true })` when `data` can be `null`
6. `@ApiErrorResult` per error status with `Docs.<ERROR>` — every status the endpoint answers (guards, validation,
   service), not only success
7. Copy only from `server/src/common/constants/docs.ts`, no inline strings

## DTO naming and structure

| File suffix / namespace | Purpose | Example |
|-------------------------|---------|---------|
| `.request.ts` / `*Request` | POST/PUT/PATCH body | `CreateWorkoutListRequest` |
| `.response.ts` / `*Response` | Payload in `data` | `WorkoutListResponse` |
| `.query.ts` / `*Query` | Query params (`@Query()`) | `GetWorkoutHistoryQuery` |

When export response and import body share one JSON schema: canonical fields in `*.response.ts`; import
`*.request.ts` extends it (`ImportWorkoutListsRequest extends WorkoutListsExportFileResponse`).

Required namespace pattern:

```typescript
export namespace FooRequest {
  export class Dto { /* class-validator + @ApiProperty */ }
  export namespace Swagger {
    export class FooRequestDto extends Dto {}
  }
}
```

- Files: kebab-case (`create-workout-list.request.ts`).
- `dto/` folder + `index.ts` barrel re-exporting all module DTOs.
- Every field: `@ApiProperty` / `@ApiPropertyOptional` with `example` (and `enum`, `nullable` where needed).
- Request/Query DTO: `class-validator` + `validationError(code, params)` (§ Errors by code).
- Response DTO: constructor for mapping; nested DTOs as inner classes.

## Controller — thin

- Only: guards/filters/interceptors, `request.user.id`, service call, status code mapping when needed
  (`response.status(created ? 201 : 200)`).
- Business logic lives in the service only.
- Register static routes (`export`, `import`, `active`) before `/:id`.

## Service

- `*.service.ts` — business logic, ownership checks, transactions.

## Tests

A spec for every DTO, controller and service, the e2e tests and the API collection — [testing](testing.md).

## Sequelize models

- `@ApiProperty({ example, description })` on every column (see `workout-list.model.ts`).
- `synchronize: false`; schema via migrations.

## New endpoint checklist

1. DTO (namespace + Swagger + spec)
2. Service method + spec
3. Controller method + Swagger (success + all errors) + controller spec
4. Strings in `docs.ts` and `routes.ts`
5. Changed a business rule or flow? Update `docs/domains/<domain>.md` (invariant + its test) — the HTTP contract
   itself lives in the controller and Swagger
6. Error codes in `ErrorMessages`, decorators with `validationError` (§ Errors by code)
7. Update the API collection (`server/test/api/set-forge.postman_collection.json`)
8. E2E when needed

## Enforcement

| Rule | Checked by |
|---|---|
| Imports order, curly braces | `npm run server:lint` · ESLint `curly` · ESLint `import/order` |
| Every response in the envelope, every error with its code | `npm run server:test:e2e` · `server/test/e2e/error-envelope.e2e-spec.ts` |
| Swagger decorators per endpoint, strings from `docs.ts`, a code on every thrown error and decorator | ❌ review |
