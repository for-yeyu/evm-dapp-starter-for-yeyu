# App Router (`apps/web/src/app`)

`src/app` is the thin Next.js App Router boundary responsible only for URL mapping,
document metadata, root layout mounting, framework error boundaries, and optional local
Next.js route handlers.

## Directory responsibilities

- `layout.tsx`: mounts global stylesheets, font variables, the application provider composition, and top-level [layout widgets](../widgets/README.md).
- `error.tsx` and `not-found.tsx`: segment error and 404 boundaries.
- `<route>/page.tsx`: thin route entries delegating directly to a domain page component.
- `api/**/route.ts` (optional): local Next.js Route Handlers when a route must run inside the Next.js server rather than `apps/api`.

## How to add a page route

Keep route files minimal and free of business hooks, data fetching, or complex UI markup:

```tsx
import { SwapPage } from '@/domains/swap/components/swap-page'

export default function Page() {
  return <SwapPage />
}
```

Rules:

1. Export `default function Page()` or `default function Layout()`.
2. Import the concrete `<domain>-page.tsx` module from `@/domains/<domain>/components/<domain>-page` (no barrel `index.ts`).
3. Put all section components, hooks, stores, and styles for that feature inside `src/domains/<domain>/`.

## How to add a local Next.js route handler

Prefer `apps/api` for backend HTTP endpoints. When a local Next.js handler under
`src/app/api/**/route.ts` is genuinely required:

1. Wrap the handler with `withResponse` from `@/shared/lib/http/next` instead of returning `NextResponse.json` directly.
2. Throw a `BaseError` subclass (`needFix: false` for expected client-facing errors, with optional `publicData`) and avoid local `try`/`catch` error masking.
3. Add colocated tests in `test/route.test.ts` beside `route.ts`.
