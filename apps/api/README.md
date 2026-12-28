# API Guide

This package contains the Hono backend for the monorepo. It is independent from the Next.js
application in `apps/web`.

## Structure

```text
apps/api/
  src/
    app.ts                 # Hono application assembly
    routes/                # HTTP route modules grouped by domain
    lib/http/              # error codes and public error responses
    server.ts              # Node.js server entry
```

The Hono application uses `/api` as its base path. A route registered as `/health` is available at
`/api/health`.

Run the API as an independent Node.js service with `pnpm --filter api dev`.

Add business modules under `apps/api/src/modules` when a domain needs routes, services, and schemas.
Add database access under `apps/api/src/db` when persistence becomes part of the application.
