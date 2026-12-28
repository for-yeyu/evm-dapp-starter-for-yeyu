# EVM DApp Starter

A Next.js + React Query + wagmi starter focused on clean layering:

- `app` is route entry only.
- `ui` is page/component implementation.
- `api` contains HTTP request functions.
- `hooks/api` wraps HTTP requests; `hooks/web3` wraps wagmi/viem chain and wallet actions.

## Template Scope

The default source tree contains infrastructure and a minimal home page, not runnable business demos.
Wallet connection, chain switching, providers, HTTP/error handling, config validation, styles, and
infrastructure tests are included. No example cleanup step is needed.

`src/api` and `src/hooks` start with documentation only. Create API domains, hooks, and local route
handlers when a real feature needs them; do not add empty feature folders in advance.

Documentation uses a hypothetical `profile` feature to explain the request chain:

```text
src/ui/app/profile/profile-details.tsx
-> src/hooks/api/profile/query/use-profile.ts
-> src/api/profile/query/get-profile.ts
-> src/app/api/profile/route.ts
```

These are documentation examples, not shipped routes. See `src/ui/README.md`, `src/hooks/README.md`,
and `src/api/README.md` for the corresponding snippets.

## Runtime Requirements

- Default: Node.js `24`, declared in `devEngines.runtime` in `package.json`.
- Minimum Node.js version: `>=22.22.1`.
- Node.js type definitions: `@types/node` 24.x.
- pnpm `12.31.0`, pinned by `packageManager` in `package.json`.

## Initialize A Product

1. Install the locked dependencies yourself with `vp install --frozen-lockfile`.
2. Set your app name and your own WalletConnect project ID in the matching env file. The shipped
   ID is template metadata, not the identity of your new product.
3. Review `src/configs/chains.ts`: development currently uses Sepolia/Arbitrum Sepolia, production
   uses Ethereum/Arbitrum. Configure real contract addresses and RPC endpoints for your product.
4. Set `NEXT_PUBLIC_ENVIRONMENT` deliberately for previews; Next's runtime mode is not the product
   network selector. Use ignored `.env.development.local`/`.env.production.local` for local overrides.
5. Replace the favicon, app metadata, language, and theme as required. Never put credentials in
   `NEXT_PUBLIC_*` values or public RPC URLs.
6. Follow the layer guides below. Keep the default page minimal until a real feature is implemented.

## Common Commands

For local maintainers:

```bash
vp run dev
vp run build
vp run start
vp check
vp check --fix
vp fmt
vp lint
vp test run
vp test
vp test run --coverage
vp run knip
```

Agents should follow `AGENTS.md` command restrictions instead of running project scripts directly.

`knip.json` registers `doctor.config.ts` as a tool entry point and excludes unused export reports
for generated shadcn primitives. Other Knip checks remain enabled for those files.
The supported external transport `httpRequest` is tagged `@public`, so Knip does not report it as
unused before an application adds an external API consumer. This exception is scoped to one export.
The declaration also has a rule-specific React Doctor directive for the same template API boundary.

## Dependency Updates

Renovate manages dependency update pull requests through `renovate.json`. Install the Renovate
GitHub App for the repository to enable scheduled updates and the dependency dashboard. Vite+,
Vitest, React, Next.js, and Node.js type definitions use dedicated grouping rules so related
updates arrive together.

## Testing

Vitest covers functions and API behavior only. UI pages, React components, browser behavior, and
`jsdom` are outside the current test scope.

Tests are colocated with the source module in a nested `test/` directory:

```text
src/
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

Keep one test file focused on the matching source module. Use `vp test` for a one-time local or
CI run, `vp test --watch` while developing, and `vp test --coverage` to inspect coverage.

## Architecture Overview

```text
src/
  app/        # Next.js route entries (thin layer)
  ui/         # UI implementation (pages + shared components)
  api/        # HTTP functions by domain (query/mutation/types)
  hooks/      # HTTP React Query hooks + focused wagmi/viem web3 hooks
  configs/    # Domain runtime config and build-time env validation
  lib/        # Infrastructure layer (errors/http/runtime/web3/utils)
  styles/     # Global style entry, shadcn base css, fonts
```

## Core Layering Rules

1. Client page components must not call network requests directly.
2. Client pages/components call hooks in `src/hooks`.
3. HTTP hooks call request functions in `src/api`; web3 hooks use wagmi/viem directly.
4. `src/api` uses wrapped ky request helpers only:
   - `apiRequest` for `src/app/api/**` endpoints
   - `httpRequest` for external endpoints
5. `src/app` should stay minimal and route-focused; page implementation lives in `src/ui/app`.
6. Do not put RPC calls, signatures, or wallet transactions through ky. Track receipts separately
   from submission and isolate account/chain-sensitive caches.

## Documentation Index

All project architecture docs:

- `AGENTS.md`: Agent-specific command, code style, and workflow instructions
- `.agents/skills/*/SKILL.md`: Modular agent conventions for project layers
- `.agents/skills/testing-conventions/SKILL.md`: Function and API testing conventions
- `src/app/README.md`: App Router entry-layer conventions
- `src/ui/README.md`: UI structure and component organization
- `src/api/README.md`: API request layer rules
- `src/hooks/README.md`: Hook layer and React Query conventions
- `src/configs/README.md`: Env validation and domain config boundaries
- `src/lib/README.md`: Infrastructure modules and change policy
- `src/styles/README.md`: Style entry and CSS extension rules
