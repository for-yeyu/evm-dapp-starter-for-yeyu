# App Router

Next.js resolves routes in `apps/web/src/app`. Page entries render named components
from the matching directory in [src/ui/app](../ui/README.md).

## Route map

| URL | App Router entry                       | Page component                             |
| --- | -------------------------------------- | ------------------------------------------ |
| `/` | [(home)/page.tsx](%28home%29/page.tsx) | [HomePage](../ui/app/%28home%29/index.tsx) |

The `(home)` route group organizes the files without adding a URL segment. Keep the
same group and route names in both trees. Each `page.tsx` exports a default `Page`
function. The matching UI `index.tsx` composes page sections.

## Shared layout and boundaries

- [layout.tsx](layout.tsx) sets the title from `appConfig.appName`, imports
  [global styles](../styles/README.md) and applies font variables to the body.
  It wraps the header and page content in [Providers](../ui/components/providers/index.tsx).
- [error.tsx](error.tsx) renders a client error boundary for the route segment.
- [not-found.tsx](not-found.tsx) renders the missing-page view. Both views link to
  the home page and use the shared button variants.

The [Hono service](../../../api/README.md) owns `GET /api/health`. This route tree
contains no Next.js API handlers.
