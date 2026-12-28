---
name: app-router-conventions
description: Use when creating or modifying apps/web/src/app route entries, page/layout wrappers, framework boundary files, and app-to-ui route mapping.
---

# App Router Conventions

## Scope

Applies to `apps/web/src/app/**`, including page route entries and route handlers.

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

Applies to `apps/web/src/app/**/route.ts` only. The Hono server lives in `apps/api`, outside the
Next.js App Router.

1. Keep Next.js route files thin and focused on framework boundaries.
2. Do not return `NextResponse.json` directly from feature route handlers when the shared response
   helper applies.
3. Do not add local `try`/`catch` blocks in feature route handlers.
4. Do not hide handler errors with alternate success values.
5. When a route needs a secret, read it through a purpose-built server config module.
6. Do not put page UI, React hooks, or client component logic in route handlers.

The Hono API is a separate workspace application. Add Hono routes under `apps/api/src/routes` and
start it through `apps/api/src/server.ts`.

## Workflow

1. Add route entry in `apps/web/src/app/<route>/page.tsx` or `layout.tsx`.
2. Add/update mirrored UI in `apps/web/src/ui/app/<route>/index.tsx`.
3. Keep route entry minimal: import + return.
4. Keep shared layout pieces in `apps/web/src/ui/app/layout` or route-local `layout/`.
5. For API endpoints, add Hono routes under `apps/api/src/routes` and expose them through `apps/api/src/server.ts`.

## Review Checklist

- Route file uses `Page`/`Layout` export naming.
- Route file returns route-named UI component from `@/ui/app/...`.
- Non-static styles are not introduced in `apps/web/src/app/**`.
- The Hono server entry delegates to the Hono application.
- Server config modules exist only when the app has real server-only values.
- `apps/web/src/app` <-> `apps/web/src/ui/app` mapping remains one-to-one.

## References

- `apps/web/src/app/README.md`
- `apps/web/src/ui/README.md`
