# EVM DApp Starter

A Next.js + React Query + wagmi starter focused on clean layering:

- `app` is route entry only.
- `ui` is page/component implementation.
- `api` contains HTTP request functions.
- `hooks/api` wraps HTTP requests; `hooks/web3` wraps wagmi/viem chain and wallet actions.

## Monorepo

This repository uses Vite Plus, a pnpm-backed workspace, and Turborepo. The deployable web application lives in
`apps/web` and contains both the Next.js UI and the Hono API adapter, so it can be deployed as one
Vercel Project. Vite Plus owns formatting, linting, type checking, and Vitest inside the web
workspace. Root scripts delegate those tasks through Turborepo.

For Vercel, set the project Root Directory to `apps/web`. For local development, run `vp run --filter ./apps/web dev` from
the repository root.

The web package uses Next.js for development. Use the `vp run --filter ./apps/web dev` workspace
script instead of `vp -C apps/web dev`, because the latter invokes Vite Plus's built-in Vite server
and does not start Next.js.

## Template Scope

The default source tree contains infrastructure and a minimal home page, not runnable business demos.
Wallet connection, chain switching, providers, HTTP/error handling, config validation, styles, and
infrastructure tests are included. No example cleanup step is needed.

`apps/web/src/api` and `apps/web/src/hooks` start with documentation only. Create API domains, hooks, and local route
handlers when a real feature needs them; do not add empty feature folders in advance.

Documentation uses a hypothetical `profile` feature to explain the request chain:

```text
apps/web/src/ui/app/profile/profile-details.tsx
-> apps/web/src/hooks/api/profile/query/use-profile.ts
-> apps/web/src/api/profile/query/get-profile.ts
-> apps/api/src/routes/profile.ts
```

These are documentation examples, not shipped routes. See `apps/web/src/ui/README.md`, `apps/web/src/hooks/README.md`,
and `apps/web/src/api/README.md` for the corresponding snippets.

## Environment configuration

Environment values are managed once in `.env.development` and `.env.production`.
The API scripts reuse these files so Web and API cannot drift into separate environment sources.
Ignored `.env.development.local` and `.env.production.local` files at the monorepo root can override
local values.

The `config` workspace package keeps Web and API configuration in separate entry points.
Use `config/web/client` for browser-safe values, `config/web/server` for Web
validation, and `config/api/server` for API configuration. Only `packages/config/src/env.ts`
reads `process.env`.

## Runtime Requirements

- Default: Node.js `24`, declared in `devEngines.runtime` in `package.json`.
- Minimum Node.js version: `>=22.22.1`.
- Node.js type definitions: `@types/node` 24.x.
- pnpm `12.31.0`, pinned by `packageManager` in `package.json`.

## Initialize A Product

1. Install the locked dependencies yourself with `vp install --frozen-lockfile`.
2. Set your app name in `packages/config/src/web/client.ts` and your own WalletConnect project ID
   in the matching Web env section. The shipped ID is template metadata, not the identity of your
   new product.
3. Review `apps/web/src/configs/chains.ts`: development currently uses Sepolia/Arbitrum Sepolia, production
   uses Ethereum/Arbitrum. Configure real contract addresses and RPC endpoints for your product.
4. Set `NEXT_PUBLIC_ENVIRONMENT` deliberately for previews; Next's runtime mode is not the product
   network selector. Use ignored `.env.development.local`/`.env.production.local` for local overrides.
5. Replace the favicon, app metadata, language, and theme as required. Never put credentials in
   `NEXT_PUBLIC_*` values or public RPC URLs.
6. Follow the layer guides below. Keep the default page minimal until a real feature is implemented.

## Common Commands

Run the basic Web workspace commands from the repository root:

```bash
vp run -w web:dev
vp run -w web:build
vp run -w web:start
vp run -w web:test
```

Knip is a repository-level tool:

```bash
vp run -w knip
```

## Testing

Vitest covers functions and API behavior only. UI pages, React components, browser behavior, and
`jsdom` are outside the current test scope.

Tests are colocated with the source module in a nested `test/` directory:

```text
apps/web/src/
  configs/
    validator/
      app.ts
      test/
        app.test.ts
  lib/
    utils/
      formatter/
        misc.ts
        test/
          misc.test.ts
```

Keep one test file focused on the matching source module. Use `vp -C apps/web test run` for a one-time local or
CI run, `vp -C apps/web test` while developing, and `vp -C apps/web test run --coverage` to inspect coverage.

## Architecture Overview

```text
apps/web/src/
  app/        # Next.js route entries (thin layer)
  ui/         # UI implementation (pages + shared components)
  api/        # HTTP functions by domain (query/mutation/types)
  hooks/      # HTTP React Query hooks + focused wagmi/viem web3 hooks
  configs/    # Domain runtime config and build-time env validation
  lib/        # Infrastructure layer (errors/http/runtime/web3/utils)
  styles/     # Global style entry, shadcn base css, fonts
apps/api/src/
  app.ts      # Hono API application assembly
  routes/     # HTTP route modules
  lib/        # Server-only infrastructure
```

## Core Layering Rules

1. Client page components must not call network requests directly.
2. Client pages/components call hooks in `apps/web/src/hooks`.
3. HTTP hooks call request functions in `apps/web/src/api`; web3 hooks use wagmi/viem directly.
4. `apps/web/src/api` uses wrapped ky request helpers only:
   - `apiRequest` for the standalone Hono API
   - `httpRequest` for external endpoints
5. Hono API business logic and the Node.js entry live in `apps/api/src`.
6. `apps/web/src/app` should stay minimal and route-focused; page implementation lives in `apps/web/src/ui/app`.
7. Do not put RPC calls, signatures, or wallet transactions through ky. Track receipts separately
   from submission and isolate account/chain-sensitive caches.

## Documentation Index

All project architecture docs:

- `AGENTS.md`: Agent-specific command, code style, and workflow instructions
- `.agents/skills/*/SKILL.md`: Modular agent conventions for project layers
- `.agents/skills/testing-conventions/SKILL.md`: Function and API testing conventions
- `apps/web/src/app/README.md`: App Router entry-layer conventions
- `apps/web/src/ui/README.md`: UI structure and component organization
- `apps/web/src/api/README.md`: API request layer rules
- `apps/web/src/hooks/README.md`: Hook layer and React Query conventions
- `apps/web/src/configs/README.md`: Env validation and domain config boundaries
- `apps/web/src/lib/README.md`: Infrastructure modules and change policy
- `apps/web/src/styles/README.md`: Style entry and CSS extension rules
