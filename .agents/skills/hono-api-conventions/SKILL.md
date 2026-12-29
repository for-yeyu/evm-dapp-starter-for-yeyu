---
name: hono-api-conventions
description: Use when changing Hono feature modules, validation, middleware, request logging or server lifecycle in apps/api.
---

# Hono API

Paths below start at `apps/api/src`.

## Application and listener

- `server.ts` owns the Node listener and SIGINT/SIGTERM shutdown. Mark readiness
  unavailable before closing the listener. Keep liveness and readiness responses uncached.
- `app.ts` assembles `Hono<AppEnv>` under `/api`. Keep it importable without starting a
  server. Register error and not-found handlers, then request logging, secure headers,
  CORS and feature controllers. Keep the API prefix in one place.
- The API runs TypeScript source directly. Use explicit `.ts` extensions on relative
  imports and syntax compatible with Node type stripping.

## Feature modules

- In `modules/<feature>/`, define paths, status codes and JSON responses in
  `<feature>.controller.ts`. Mount the controller in `app.ts` with `honoApp.route`.
  Use the health module as a working example.
- Define Zod schemas in `<feature>.schema.ts`. Validate `param`, `query` and `json`
  with `zValidator` from `lib/http/z-validator.ts` and consume `context.req.valid(...)`.
- Keep business decisions, external clients and persistence in `<feature>.service.ts`.
  Pass plain inputs so services stay independent of Hono Context.
  Put route-specific guards in `<feature>.middleware.ts` when needed.

## Errors and observability

- Throw `AppError` with a code from `lib/http/error-code.ts` for expected failures.
  Its message and details are public. Validation errors use field paths and messages.
- Keep status mapping and serialization in `lib/http/`. Let `handleError` log unexpected
  failures and return a redacted 500 with code `INTERNAL_SERVER_ERROR`.
- Use `context.get('logger')` inside handlers to retain the request ID. Preserve
  `x-request-id` on responses and expose it through CORS.
- Keep request completion logs structured with method, path, status and duration.
  Use the shared Pino logger for JSON in production and pretty output in development.
