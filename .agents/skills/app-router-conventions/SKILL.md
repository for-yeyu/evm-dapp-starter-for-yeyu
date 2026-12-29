---
name: app-router-conventions
description: Use when creating or modifying apps/web/src/app route entries, page/layout wrappers, framework boundary files, and app-to-domain route mapping.
---

# App Router Conventions

## Scope

Applies to `apps/web/src/app/**`, including page route entries, root layout, error boundaries, and Next.js route handlers.

## Page Route Rules

1. Keep `apps/web/src/app` as a thin route-entry layer.
2. Avoid page UI implementation details, business hooks, or data fetching logic in client page UI inside route files.
3. For non-static pages, do not write page-specific styles in `apps/web/src/app`.
4. Route entries export only `default function Page()` or `default function Layout()`.
5. Route entries return named page components imported from concrete `apps/web/src/domains/<domain>/components/<domain>-page.tsx` files.

Example:

```tsx
import { HomePage } from '@/domains/home/components/home-page'

export default function Page() {
  return <HomePage />
}
```

## Route-To-Domain Mapping

Route segments map to the owning business domain's page component:

```text
apps/web/src/app/(home)/page.tsx
-> apps/web/src/domains/home/components/home-page.tsx
```

Global handlers and UI primitives live under `apps/web/src/shared/ui`, while the
application provider composition lives under `apps/web/src/widgets/*`. Both are mounted
in `apps/web/src/app/layout.tsx`.

## Route Handler Rules

Applies to `apps/web/src/app/**/route.ts` only. The Hono server lives in `apps/api`, outside the Next.js App Router.

1. Keep Next.js route files thin and focused on framework boundaries.
2. Wrap Next.js route handlers with `withResponse` from `@/shared/lib/http/next` instead of returning `NextResponse.json` directly.
3. Do not add local `try`/`catch` blocks or mask errors with alternate success values in feature route handlers.
4. When a route needs a secret, read it through a server-only config module.
5. Do not put page UI, React hooks, or client component logic in route handlers.

The Hono API is a separate workspace application. Add Hono routes under `apps/api/src/routes` and start it through `apps/api/src/server.ts`.

## Workflow

1. Add or update the domain page component in `apps/web/src/domains/<domain>/components/<domain>-page.tsx`.
2. Add the thin route entry in `apps/web/src/app/<route>/page.tsx` or `layout.tsx`.
3. Keep route entry minimal: concrete import + return.
4. For backend API endpoints, add Hono routes under `apps/api/src/routes`.

## Review Checklist

- Route file uses `Page`/`Layout` default export naming.
- Route file imports a concrete page component from `@/domains/<domain>/components/...`.
- Non-static styles and feature UI details are not placed in `apps/web/src/app/**`.
- Local Next route handlers (if any) wrap handlers with `withResponse`.

## References

- `apps/web/src/app/README.md`
- `apps/web/src/domains/README.md`
