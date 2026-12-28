---
name: app-router-conventions
description: Use when creating or modifying apps/web/src/app route entries, page/layout wrappers, framework boundary files, apps/web/src/app/api/** route handlers, and app-to-ui route mapping.
---

# App Router Conventions

## Scope

Applies to `apps/web/src/app/**`, including page route entries and `apps/web/src/app/api/**/route.ts` handlers.

## Page Route Rules

1. Keep `apps/web/src/app` as a thin route-entry layer.
2. Avoid page UI implementation details in route files.
3. For non-static pages, do not write page-specific styles in `apps/web/src/app`.
4. Route entries export only `default function Page()` or `default function Layout()`.
5. Route entries return named components imported from mirrored `apps/web/src/ui/app` paths.

Example:

```tsx
import { HomePage } from '@/ui/app/(home)'

export default function Page() {
  return <HomePage />
}
```

## Folder Mapping Rule

Keep route path and UI path aligned:

```text
apps/web/src/app/(home)/page.tsx
apps/web/src/ui/app/(home)/index.tsx
```

## Route Handler Rules

Applies to `apps/web/src/app/api/**/route.ts`.

1. Keep `apps/web/src/app/api/[[...route]]/route.ts` as the single Hono adapter for the API surface.
2. Put Hono routes, middleware, and backend services under `apps/web/src/server/hono`.
3. Do not return `NextResponse.json` directly from the Hono adapter.
4. Do not add local `try`/`catch` blocks in Hono routes or middleware.
5. Do not hide handler errors with alternate success values.
6. When a route needs a secret, read it through a purpose-built server config module.
7. Do not put page UI, React hooks, or client component logic in server routes.
8. Do not call local `apps/web/src/api` request functions from server routes to reach the same app.

Keep the Next adapter thin:

```ts
import { handle } from '@hono/vercel'
import { honoApp } from '@/server/hono/app'

export const GET = handle(honoApp)
```

Add `export const runtime = 'edge'` only when the endpoint is compatible with and benefits from the Edge runtime.

## Workflow

1. Add route entry in `apps/web/src/app/<route>/page.tsx` or `layout.tsx`.
2. Add/update mirrored UI in `apps/web/src/ui/app/<route>/index.tsx`.
3. Keep route entry minimal: import + return.
4. Keep shared layout pieces in `apps/web/src/ui/app/layout` or route-local `layout/`.
5. For API endpoints, add Hono routes under `apps/web/src/server/hono`, then expose them through the catch-all adapter.

## Review Checklist

- Route file uses `Page`/`Layout` export naming.
- Route file returns route-named UI component from `@/ui/app/...`.
- Non-static styles are not introduced in `apps/web/src/app/**`.
- The catch-all API adapter delegates to the Hono application.
- Server config modules exist only when the app has real server-only values.
- `apps/web/src/app` <-> `apps/web/src/ui/app` mapping remains one-to-one.

## References

- `apps/web/src/app/README.md`
- `apps/web/src/ui/README.md`
