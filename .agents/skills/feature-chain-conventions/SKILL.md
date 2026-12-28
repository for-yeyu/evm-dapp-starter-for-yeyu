---
name: feature-chain-conventions
description: Use when implementing, planning, or reviewing feature work that may span apps/web/src/app, apps/web/src/ui, apps/web/src/hooks, apps/web/src/api, apps/web/src/app/api route handlers, apps/web/src/configs, apps/web/src/lib, or apps/web/src/styles; use to decide which project layers and convention skills should be applied.
---

# Feature Chain Conventions

## Purpose

Use this as the navigation skill before touching multiple project layers.

Canonical HTTP data flow:

```text
apps/web/src/ui/app page/component
-> apps/web/src/hooks/api query|mutation hook
-> apps/web/src/api query|mutation request function
-> apps/web/src/app/api/[[...route]]/route.ts
-> apps/web/src/server/hono route or external service
-> apps/web/src/lib/http/configs/errors infrastructure
```

Canonical chain/wallet flow:

```text
apps/web/src/ui/app page/component
-> focused apps/web/src/hooks/web3 hook
-> wagmi/viem RPC or wallet action
-> apps/web/src/configs chain/contracts + apps/web/src/lib/abis + shared providers/errors
```

Do not route RPC/signing through ky or add `apps/web/src/api` wrappers around wagmi hooks.
RainbowKit presentation hooks may stay in wallet UI; business chain actions belong in web3 hooks.

Canonical route mapping:

```text
apps/web/src/app/<route>/page.tsx
-> apps/web/src/ui/app/<route>/index.tsx
```

## Layer Responsibilities

- `apps/web/src/app/**`: thin route entries and Next framework files.
- `apps/web/src/ui/**`: page UI, user interactions, providers, shared UI, SVG components.
- `apps/web/src/hooks/**`: React hooks; API hooks are the only client-side path to request functions.
- `apps/web/src/api/**`: typed HTTP request functions and API contracts.
- `apps/web/src/app/api/**`: thin Next.js adapters for server routes.
- `apps/web/src/server/**`: Hono routes, middleware, services, and server-only business logic.
- `apps/web/src/configs/**`: validated runtime config entry points.
- `apps/web/src/lib/**`: foundational HTTP, error, runtime, web3, and utility code.
- `apps/web/src/styles/**`: global style entry, font setup, and global CSS.

## Skill Routing

- New page or route entry: use `app-router-conventions` and `ui-conventions`.
- HTTP data fetching or mutations: use `hooks-conventions` and `api-conventions`.
- Chain RPC or wallet actions: use `hooks-conventions`; use `configs-conventions` for addresses/chains and `lib-infrastructure-conventions` for ABI or shared web3 wiring.
- Next route handler under `apps/web/src/app/api`: use `app-router-conventions` and `lib-infrastructure-conventions` when the adapter or shared error behavior changes.
- Hono route or middleware under `apps/web/src/server`: use `app-router-conventions` for the adapter boundary and `lib-infrastructure-conventions` for shared server infrastructure.
- Env/config changes: use `configs-conventions`.
- Shared utility, error, HTTP, runtime, or web3 changes: use `lib-infrastructure-conventions`.
- Global CSS or fonts: use `styles-conventions`.
- Code shape, naming, className extraction, local type decisions, component props boundaries, hook shape, Zustand store decisions, dependency changes, scripts, and commit-message requests: use `project-workflow-conventions`.
- Function and API tests: use `testing-conventions`; also load the source layer skill when the tested module belongs to `apps/web/src/api`, `apps/web/src/app`, `apps/web/src/configs`, or `apps/web/src/lib`.

## Workflow

1. Identify the feature surface: page, route handler, hook, request function, config, utility, style, or dependency.
2. Start at the outermost user-facing layer and follow the chain inward only as needed.
3. Keep each layer thin and focused on its responsibility.
4. Preserve mirrored paths between `apps/web/src/app`, `apps/web/src/ui/app`, `apps/web/src/api`, and `apps/web/src/hooks/api`.
5. Import from concrete files instead of folder paths.
6. Stop at the narrowest layer that satisfies the request.

## Review Checklist

- The feature follows the expected client data flow.
- Route files stay thin and UI remains in `apps/web/src/ui/app`.
- Client components do not call request functions or route handlers directly.
- Components, hooks, and stores stay split by responsibility.
- Server route handlers use the project response/error conventions.
- Cross-layer changes are intentional and scoped.
