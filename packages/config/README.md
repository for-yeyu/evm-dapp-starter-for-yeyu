# Workspace Configuration (`packages/config`)

`packages/config` is the repository's single environment-reading and startup-validation
boundary. Applications never access `process.env` directly; they import typed config
entries from this package.

## Package exports

| Export                    | Target consumer                                             | Responsibility                                                                    |
| ------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `@repo/config/web/client` | `apps/web/src/shared/config/*`                              | Browser-safe public Web configuration with lightweight runtime narrowing (no Zod) |
| `@repo/config/web/server` | `apps/web/next.config.ts` and `apps/web/vitest.setup.ts`    | Startup/build Zod validation for Web environment variables                        |
| `@repo/config/api/server` | `apps/api/src/config/app.ts` and `apps/api/vitest.setup.ts` | Startup Zod validation for API environment variables                              |

## Internal structure

```text
packages/config/src/
  env.ts                 # Sole module permitted to read process.env (enforced by Oxlint)
  shared/environment.ts  # Shared Environment union ('development' | 'production')
  schemas/
    environment.ts       # Shared Zod validator for NEXT_PUBLIC_ENVIRONMENT
    web.ts               # Web environment schema and URL validation
    api.ts               # API environment schema and CORS rules
  web/
    env.ts               # Picks NEXT_PUBLIC_* variables for Web
    values.ts            # Shared WalletConnect ID rules and API URL normalization
    client.ts            # Browser-safe public config (must never import zod)
    server.ts            # Parses Web variables and maps them to webConfig
  api/
    env.ts               # Picks API_* and shared environment variables for Hono
    server.ts            # Parses API variables and maps them to apiConfig
```

## Configuration sources

| Lifecycle                                                         | Injected file                                      | Local override                                           |
| ----------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------- |
| Development (`dev`, `*:dev`)                                      | Root `.env.development` via root `dotenvx` scripts | Root `.env.development.local`                            |
| Tests (`test`, `test:watch`, `test:coverage`, `*:test`)           | Root `.env.development` via `dotenvx --overload`   | No local override                                        |
| Production build & start (`build`, `start`, `*:build`, `*:start`) | Root `.env.production` via root `dotenvx` scripts  | Root `.env.production.local` or platform shell variables |

For development and production, shell and platform environment variables take highest precedence,
followed by `*.local` files, then base `.env.<mode>` files. Root test scripts load only
`.env.development`, overriding matching shell variables and skipping `.env.development.local`.
Never add `.env*` files inside `apps/*` or `packages/*`, and never add environment fallback
defaults in `vitest.setup.ts`.

The API accepts `API_CORS_ORIGINS=*` only in development. Production startup requires
one or more comma-separated HTTP(S) origins, such as `https://app.example.com`.
The validator normalizes a trailing slash and default ports. It rejects empty entries,
wildcard hosts, credentials, paths, queries and fragments.

## How to add configuration

1. **Decide whether it belongs in `.env*`**:
   - Static values committed to code (supported chains, fallback RPC endpoints, contract addresses, UI constants) belong directly in `apps/web/src/shared/config/*.ts` or domain files — **not** here.
   - Deployment-varying values or secrets belong in `.env*` and `packages/config`.
2. **Wire a new environment variable**:
   - Read `process.env.<KEY>` using static dot access in `src/env.ts`.
   - Forward it in `src/web/env.ts` or `src/api/env.ts`.
   - Define validation and normalization in `src/schemas/web.ts` or `src/schemas/api.ts`. Map the parsed field in the matching `server.ts`.
   - Expose public `NEXT_PUBLIC_*` values in `src/web/client.ts`. Keep Zod and `src/schemas/` out of browser imports.
   - Update the root environment files and [Turbo configuration](../../turbo.json). For test inputs, update the corresponding [Web](../../apps/web/turbo.json) or [API](../../apps/api/turbo.json) task variables.
   - Expose it through a focused module in `apps/web/src/shared/config/` or `apps/api/src/config/app.ts`, and cover validation behavior in colocated `test/*.test.ts`.
