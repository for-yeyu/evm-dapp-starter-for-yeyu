# Hono API

[server.ts](src/server.ts) imports `config/api/server` and passes `honoApp.fetch` and
the validated port to `@hono/node-server`. [app.ts](src/app.ts) assembles the Hono
application, registers its error handlers and mounts routes under `/api`.
Importing the app directly gives callers a request handler without opening a socket.

## Routes

| Method | Path          | Handler                             | Success response             |
| ------ | ------------- | ----------------------------------- | ---------------------------- |
| GET    | `/api/health` | [healthRoute](src/routes/health.ts) | `200` with `{"status":"ok"}` |

The health route declares `/health` relative to the application base path. It reports
that the HTTP service can respond. It makes no calls to a database or blockchain.

## Error responses

[error-response.ts](src/lib/http/error-response.ts) serializes errors as JSON.
An unmatched route returns HTTP 404 with this body.

```json
{
  "success": false,
  "error": { "code": "NOT_FOUND", "message": "Not found" }
}
```

- [AppError](src/lib/http/app-error.ts) maps [error codes](src/lib/http/error-code.ts)
  to HTTP statuses. Its message and optional `details` array are public. Each detail
  contains a `path` and a `message`.
- A Hono `HTTPException` with status 400 returns `BAD_REQUEST` and `Invalid request`.
- The handler logs other unexpected errors and returns HTTP 500 with
  `INTERNAL_SERVER_ERROR` and `Internal server error`.

See [configuration sources](../../packages/config/README.md#configuration-sources) for
startup settings and [Web HTTP requests](../web/src/api/README.md) for browser routing.
