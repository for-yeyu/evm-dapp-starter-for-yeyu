---
name: hono-api-conventions
description: Use when creating, updating, or reviewing Hono backend code in apps/api/src, including app.ts middleware assembly, server.ts lifecycle, feature modules under apps/api/src/modules, request validation with zValidator, AppError handling, and structured request logging.
---

# Hono API Conventions

## Scope

Applies to `apps/api/src/**` and API environment rules in `packages/config/src/api/**`.

## Directory Layout

```text
apps/api/src/
  server.ts                # Node.js listener and SIGINT/SIGTERM graceful shutdown
  app.ts                   # Hono<AppEnv> assembly, global middleware, controller mounting
  config/
    app.ts                 # Validated runtime config from @repo/config/api/server
  lib/
    logger/
      logger.ts            # Pino logger (JSON in prod, pino-pretty in dev)
    http/
      request-context.ts   # AppEnv context variable types (logger, requestId)
      request-logger.ts    # x-request-id + child logger + latency/status logging
      error-code.ts        # Allowed public error codes
      app-error.ts         # Expected client-facing error class
      error-response.ts    # Global onError and notFound serializers
      z-validator.ts       # Validation middleware converting schema issues to AppError
  modules/<feature>/
    <feature>.controller.ts
    <feature>.service.ts
    <feature>.schema.ts
    <feature>.middleware.ts
    test/
      <feature>.controller.test.ts
```

## Responsibilities And Flow

Keep request flow directional:

```text
app.ts -> modules/<feature>/<feature>.controller.ts -> <feature>.schema.ts / <feature>.service.ts
```

1. `app.ts` owns global composition only: `onError`, `notFound`, `requestLogger`, `secureHeaders`, `cors`, and `honoApp.route('/<resource>', controller)`.
2. `*.controller.ts` owns HTTP concerns only: route paths, `zValidator` middleware, calling services, HTTP status codes, and JSON response bodies.
3. `*.service.ts` owns business rules, external client calls, and persistence logic without coupling to Hono `Context`.
4. `*.schema.ts` defines Zod request validation schemas (`import { z } from 'zod'`).
5. Create only the files a module actually needs; do not add `index.ts` barrel exports.

## HTTP, Validation, And Error Rules

1. Validate `param`, `query`, and `json` inputs with `zValidator` from `src/lib/http/z-validator.ts` and read parsed values with `context.req.valid(...)`.
2. Throw `AppError` with a code from `src/lib/http/error-code.ts` for expected client-facing failures.
3. Do not add local `try`/`catch` blocks or alternate success responses for ordinary control flow; let `handleError` redact unexpected failures to HTTP 500 `INTERNAL_SERVER_ERROR`. RPC fallback configuration is limited to the Web chain transport layer.
4. Use `context.get('logger')` for request-scoped logging so entries carry `requestId`.
5. Preserve the `x-request-id` response header and unified error envelope `{ success: false, error: { code, message, details? } }`.

## Testing

1. Place tests in `test/<name>.test.ts` beside the source file and import from `vite-plus/test`.
2. Exercise public route contracts with `honoApp.request(...)` without opening a TCP port.
3. Assert HTTP status, JSON body shape, validation error `details`, and headers (`x-request-id`, CORS).

## References

- `apps/api/README.md`
- `packages/config/README.md`
