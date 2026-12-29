# Workspace Configuration (`packages/config`)

`packages/config` is the repository's single environment-reading and startup-validation
boundary. Applications never access `process.env` directly; they import typed config
entries from this package.

## Package exports

| Export              | Target consumer                                             | Responsibility                                                                    |
| ------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `config/web/client` | `apps/web/src/shared/config/*`                              | Browser-safe public Web configuration with lightweight runtime narrowing (no Zod) |
| `config/web/server` | `apps/web/next.config.ts` and `apps/web/vitest.setup.ts`    | Startup/build Zod validation for Web environment variables                        |
| `config/api/server` | `apps/api/src/config/app.ts` and `apps/api/vitest.setup.ts` | Startup Zod validation for API environment variables                              |

## Internal structure

```text
packages/config/src/
  env.ts                 # Sole module permitted to read process.env (enforced by Oxlint)
  shared/environment.ts  # Shared Environment union ('development' | 'production')
  web/
    env.ts               # Picks NEXT_PUBLIC_* variables for Web
    client.ts            # Browser-safe public config (must never import zod)
    server.ts            # Zod schema validation for Web startup/build
  api/
    env.ts               # Picks API_* and shared environment variables for Hono
    server.ts            # Zod schema validation for API startup
```

## Configuration sources

| Lifecycle                                                         | Injected file                                      | Local override                                           |
| ----------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------- |
| Development & tests (`dev`, `test*`, `*:dev`, `*:test`)           | Root `.env.development` via root `dotenvx` scripts | Root `.env.development.local`                            |
| Production build & start (`build`, `start`, `*:build`, `*:start`) | Root `.env.production` via root `dotenvx` scripts  | Root `.env.production.local` or platform shell variables |

Shell and platform environment variables take highest precedence, followed by `*.local`
files, then base `.env.<mode>` files. Never add `.env*` files inside `apps/*` or
`packages/*`, and never add fallback defaults in `vitest.setup.ts`.

## How to add configuration

1. **Decide whether it belongs in `.env*`**:
   - Static values committed to code (supported chains, fallback RPC endpoints, contract addresses, UI constants) belong directly in `apps/web/src/shared/config/*.ts` or domain files — **not** here.
   - Deployment-varying values or secrets belong in `.env*` and `packages/config`.
2. **Wire a new environment variable**:
   - Read `process.env.<KEY>` using static dot access in `src/env.ts`.
   - Forward it in `src/web/env.ts` or `src/api/env.ts`.
   - Validate it with Zod in the matching `server.ts` (and expose public `NEXT_PUBLIC_*` values in `src/web/client.ts` without importing `zod`).
   - Add the key to root `.env.development` / `.env.production` (if required) and to [turbo.json](../../turbo.json) `env` / `passThroughEnv`.
   - Expose it through a focused module in `apps/web/src/shared/config/` or `apps/api/src/config/app.ts`, and cover validation behavior in colocated `test/*.test.ts`.
