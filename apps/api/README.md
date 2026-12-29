# Hono API (`apps/api`)

`apps/api` is a standalone Node.js HTTP service powered by Hono and mounted under `/api`.
`src/server.ts` owns the TCP listener and `SIGINT` / `SIGTERM` graceful shutdown;
`src/app.ts` owns global middleware and route mounting so `honoApp.request()` can be
exercised directly in tests without opening a network port.

## Production runtime

Run `vp run api:start` from the repository root. The script loads production settings
through dotenvx and starts the Hono workspace through Turbo. The API runs
`node src/server.ts` directly on Node.js 24 (>=24.11.0). It has no separate build step.
Keep `packages/config` linked as a workspace and include both workspaces' source files.
The root command also requires the repository's CLI tools.

Use explicit `.ts` extensions for relative imports and `import type` for type-only
dependencies. The API and config TypeScript settings enforce compatibility with
[Node.js type stripping](https://nodejs.org/docs/latest-v24.x/api/typescript.html).

## Health checks

- `GET /api/health` reports process liveness with HTTP 200.
- `GET /api/health/ready` returns HTTP 200 while ready. On SIGINT or SIGTERM, the API
  marks itself unavailable before closing the listener. Any readiness request still
  being handled at that point can return HTTP 503 with `SERVICE_UNAVAILABLE`.

Both responses disable caching. The API currently has no external dependencies to probe.

## Directory layout

```text
apps/api/src/
  server.ts                # Node.js server entrypoint and graceful shutdown
  app.ts                   # Hono<AppEnv> instance, global middleware, controller mounting
  config/
    app.ts                 # Validated runtime config imported from @repo/config/api/server
  lib/
    logger/
      logger.ts            # Pino logger (JSON in production, pino-pretty in development)
    http/
      request-context.ts   # AppEnv context variables (requestId, request-scoped logger)
      request-logger.ts    # x-request-id propagation and latency/status logging
      error-code.ts        # Public error code constants
      app-error.ts         # Expected client-facing error class with HTTP status mapping
      error-response.ts    # Global onError and notFound JSON serializers
      z-validator.ts       # Zod validation middleware converting issues into AppError
  modules/
    <feature>/             # Self-contained feature modules
```

Keep dependencies strictly directional:

```text
app.ts -> modules/<feature>/<feature>.controller.ts -> <feature>.schema.ts / <feature>.service.ts
```

## Adding a feature module

Create only the files your module needs under `src/modules/<feature>/` (never create
empty placeholder files or `index.ts` barrel exports):

```text
src/modules/<feature>/
  <feature>.controller.ts  # Route definitions, zValidator middleware, HTTP status/JSON output
  <feature>.service.ts     # Business logic and external/persistence calls (no Hono Context)
  <feature>.schema.ts      # Zod schemas for param, query, and json payloads
  <feature>.middleware.ts  # Optional route-scoped guard or context enrichment
  test/
    <feature>.controller.test.ts
```

Usage rules:

1. Validate request `param`, `query`, and `json` inputs with `zValidator` from `src/lib/http/z-validator.ts` and read typed values via `context.req.valid(...)`.
2. Log within handlers using `context.get('logger')` so log entries include `requestId`.
3. Mount the controller in `src/app.ts` via `honoApp.route('/<resource>', <feature>Controller)`.
4. Test public route contracts in `test/<feature>.controller.test.ts` via `honoApp.request(...)`.

## Error responses

Do not wrap normal controller/service logic in local `try`/`catch` blocks. Throw
`AppError` with an `errorCode` from `src/lib/http/error-code.ts` for expected failures,
and let `error-response.ts` serialize all errors into the unified envelope:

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

Hono `HTTPException` responses preserve 400, 401, 403, 404, 405, 409, 422, 429 and
503 with fixed public messages. Schema validation continues to return HTTP 400 with
`VALIDATION_ERROR`. Unexpected exceptions are logged at `error` level and redacted to
HTTP 500 with code `INTERNAL_SERVER_ERROR`.

## Pure-frontend projects

`apps/web` has no package or build dependency on `apps/api`:

- **Leave dormant**: run `vp run web:dev` / `vp run web:build` without setting `API_*` variables in deployment.
- **Remove completely**: delete `apps/api` (`rm -rf apps/api`) if no standalone backend is needed.

See [configuration sources](../../packages/config/README.md#configuration-sources) and
[Web URL resolution](../web/src/domains/README.md#url-resolution) for cross-origin and
same-origin routing.
