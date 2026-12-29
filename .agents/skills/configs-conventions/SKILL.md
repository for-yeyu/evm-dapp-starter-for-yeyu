---
name: configs-conventions
description: Use when changing typed configuration, environment variables, Turbo environment forwarding, chain definitions or RPC endpoints.
---

# Configuration

## Runtime entries

- `@repo/config/web/client` supplies browser-safe values to `apps/web/src/shared/config/`.
  Keep Zod, server schemas and private values out of its import graph.
- `@repo/config/web/server` runs Web validation through `apps/web/next.config.ts`.
  Keep the startup import. Create a Web-only `shared/config/server.ts` with
  `import 'server-only'` only when a server feature actually needs a secret.
- `@repo/config/api/server` validates Hono settings. Read them in API code through
  `apps/api/src/config/app.ts`. Production CORS requires explicit HTTP(S) origins.
  A single wildcard is allowed in development only.

## Adding a setting

1. Decide whether the value varies by deployment. Keep static chain definitions, contract
   addresses, UI constants and RPC lists in typed code.
2. Add static property access in `packages/config/src/env.ts`. Select only the needed keys
   in `web/env.ts` or `api/env.ts` within that package. Public `NEXT_PUBLIC_*` values
   are embedded in Web builds. Keep secrets out of public fields and tracked files.
3. Validate in `schemas/web.ts` or `schemas/api.ts` and map the result in the matching
   `server.ts`. For browser values, update `web/client.ts` too. Share lightweight
   normalization in `web/values.ts` and environment names in `shared/environment.ts`.
4. Update the applicable root environment files and Turbo task variables. Use `env` for
   values affecting cached outputs and `passThroughEnv` for uncached runtime settings.
   Account for workspace overrides in `apps/web/turbo.json` and `apps/api/turbo.json`.
5. Expose the value through a focused application config module. Keep app identity
   and wallet metadata in `shared/config/app.ts`.

## Chains and workspace settings

- In `apps/web/src/shared/config/chains.ts`, update `ChainId`, supported IDs by
  environment, chain metadata and a nonempty RPC URL list together. The first supported
  chain is the initial network. Transport construction lives in `shared/lib/web3/wagmi.ts`.
- Keep shared dependency versions in the pnpm catalog and use `workspace:*` for local
  `@repo` packages. Keep common compiler settings in `tsconfig.base.json`, Node settings
  in `tsconfig.node.json` and framework options in the consuming workspace.
