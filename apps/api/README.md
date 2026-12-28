# Hono API

[server.ts](src/server.ts) starts `@hono/node-server` on the validated port from
[config/app.ts](src/config/app.ts), logs structured startup metadata, and closes the
listener gracefully on `SIGINT` and `SIGTERM`. [app.ts](src/app.ts) assembles the
`Hono<AppEnv>` instance under `/api`, registers error handlers, attaches request ID
logging, security headers and CORS, and mounts feature controllers. Importing
`honoApp` directly provides an in-memory request handler (`honoApp.request()`) for
tests or serverless runtimes without opening a socket.

## Architecture

```text
apps/api/src/
  server.ts                Node.js entrypoint with SIGINT/SIGTERM graceful shutdown
  app.ts                   Hono<AppEnv> assembly, middleware and route mounting
  config/
    app.ts                 Validated runtime config from config/api/server
  lib/
    logger/
      logger.ts            Pino logger (JSON in production, pino-pretty in dev)
    http/
      request-context.ts   AppEnv variables (requestId and request-scoped logger)
      request-logger.ts    x-request-id propagation, timing and status-based logs
      error-code.ts        Public error code constants
      app-error.ts         Expected application error class with HTTP status mapping
      error-response.ts    Global onError and notFound JSON serializers
      z-validator.ts       Zod validation middleware mapping schema issues to AppError
  modules/
    health/
      health.controller.ts HTTP routes for GET /api and GET /api/health
      health.service.ts    Pure health and service overview logic
```

Keep dependencies directional:

```text
app.ts -> modules/<feature>/<feature>.controller.ts -> <feature>.schema.ts / <feature>.service.ts
```

## Built-in endpoints

| Method | Path          | Handler                                                     | Success response                                           |
| ------ | ------------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| GET    | `/api`        | [healthController](src/modules/health/health.controller.ts) | `200` with `{"message":"Hello Hono~","environment":"..."}` |
| GET    | `/api/health` | [healthController](src/modules/health/health.controller.ts) | `200` with `{"status":"ok"}`                               |

Every response includes `x-request-id` and standard security headers from
`hono/secure-headers`. CORS origins are controlled by `API_CORS_ORIGINS` (comma-separated
URLs or `*`).

## Adding a feature module

Create a directory under `src/modules/<feature>`:

```text
src/modules/<feature>/
  <feature>.controller.ts
  <feature>.service.ts
  <feature>.schema.ts
  <feature>.middleware.ts   # optional route guard / context setup
  test/
    <feature>.controller.test.ts
```

- Define Zod schemas in `<feature>.schema.ts` using `zod`.
- Validate `param`, `query`, or `json` input with [zValidator](src/lib/http/z-validator.ts)
  and read typed values via `context.req.valid(...)`.
- Mount the controller in [app.ts](src/app.ts) with `honoApp.route('/<resource>', controller)`.

## Error responses

[error-response.ts](src/lib/http/error-response.ts) serializes failures as JSON and
records them through the request-scoped logger (`context.get('logger')`).

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "details": [{ "path": "address", "message": "Invalid EVM address" }]
  }
}
```

- [AppError](src/lib/http/app-error.ts) maps [error codes](src/lib/http/error-code.ts)
  (`BAD_REQUEST`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
  `CONFLICT`, `TOO_MANY_REQUESTS`, `INTERNAL_SERVER_ERROR`) to HTTP statuses.
- Hono `HTTPException` statuses `400`, `401`, `403`, `404`, and `429` map to their
  corresponding public error codes.
- Unexpected errors log at `error` level and return HTTP `500` with
  `INTERNAL_SERVER_ERROR` and `Internal server error`.

## Pure-frontend projects

`apps/web` has zero package or build dependencies on `apps/api`, and `config/web/*`
does not validate `API_*` variables:

- **Keep dormant**: run `pnpm run web:dev` and `pnpm run web:build`; deploy `apps/web`
  without setting `API_PORT` or `API_CORS_ORIGINS`.
- **Remove completely**: delete `apps/api` (`rm -rf apps/api`). Pre-commit type checks
  use `vp run -r --if-present typecheck` and continue working without edits.

See [configuration sources](../../packages/config/README.md#configuration-sources) for
startup settings and [Web domains](../web/src/domains/README.md#url-resolution) for browser routing.
