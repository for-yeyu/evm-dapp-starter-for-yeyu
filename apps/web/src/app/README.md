# App Router

Next.js resolves routes in `apps/web/src/app`. Route entries remain thin and delegate
page composition to feature domains under [src/domains](../domains/README.md).

## Route map

| URL | App Router entry                       | Domain page component                                |
| --- | -------------------------------------- | ---------------------------------------------------- |
| `/` | [(home)/page.tsx](%28home%29/page.tsx) | [HomePage](../domains/home/components/home-page.tsx) |

Each `page.tsx` exports a default `Page` function and renders the concrete page entry
component from its matching domain.

## Shared layout and boundaries

- [layout.tsx](layout.tsx) sets the title from `appConfig.appName`, imports
  [global styles](../shared/styles/README.md) and applies font variables to the body.
  It wraps [Header](../widgets/header/header.tsx) and page content in
  [Providers](../shared/ui/providers/providers.tsx).
- [error.tsx](error.tsx) renders a client error boundary for the route segment.
- [not-found.tsx](not-found.tsx) renders the missing-page view. Both views link to
  the home page and use the shared button variants.

The [Hono service](../../../api/README.md) owns `GET /api/health`. This route tree
contains no Next.js API handlers.
