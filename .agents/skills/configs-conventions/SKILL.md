---
name: configs-conventions
description: Use when adding or updating runtime configuration in apps/web/src/shared/config or environment schemas in packages/config.
---

# Configs Conventions

## Scope

Applies to `apps/web/src/shared/config/**` and workspace env validation in `packages/config/**`.

## Structure Rules

```text
packages/config/src/
  env.ts                 # raw process.env reader
  shared/environment.ts  # environment names and Environment type
  web/client.ts          # browser-safe public values (no Zod imports)
  web/server.ts          # Zod validation imported by apps/web/next.config.ts
  api/server.ts          # Zod validation imported by apps/api/src/server.ts

apps/web/src/shared/config/
  app.ts                 # public app identity and WalletConnect project ID
  environment.ts         # public environment value and Environment type
  chains.ts              # supported EVM chains by environment
```

## Hard Rules

1. `packages/config/src/env.ts` is the **only** source file in the repository permitted to read `process.env` (enforced by oxlint `no-restricted-properties`). Never read `process.env.*` directly in `apps/web`, `apps/api`, or other `packages/config` modules.
2. Root `.env*` files (`.env.development`, `.env.production`, and optional `*.local` overrides) are injected at the monorepo root via `dotenvx` and forwarded by `turbo.json` (`passThroughEnv` / `env`). Never add `.env*` files or symlinks inside `apps/*`.
3. Zod schemas execute only in server entries (`packages/config/src/web/server.ts` and `packages/config/src/api/server.ts`); `zod` must never be reachable from browser-side imports.
4. `apps/web/next.config.ts` imports `'@repo/config/web/server'` to validate Web env vars at startup/build.
5. Browser-safe runtime modules under `apps/web/src/shared/config/**` read from `'@repo/config/web/client'` and narrow values with TypeScript types; Hono modules import from `apps/api/src/config/app.ts` (`'@repo/config/api/server'`).
6. Keep app identity and wallet provider metadata together in `app.ts`; split other runtime config by concern (such as `chains.ts`).
7. Do not add an empty `server.ts` in `apps/web/src/shared/config`; create one with `import 'server-only'` only if Next.js server code genuinely requires a Web-only secret.
8. `apps/web/src/shared/config/**` must never import from `apps/web/src/domains/**`.

## Workflow

1. Add new env keys to `packages/config/src/env.ts` (the single `process.env` reader), root `.env.development` / `.env.production`, and `turbo.json` (`passThroughEnv` / `env`).
2. Select and validate the new fields in `packages/config/src/web/{env,server,client}.ts` (or `packages/config/src/api/{env,server}.ts` for Hono).
3. Expose typed Web config values in the matching module under `apps/web/src/shared/config/` (or `apps/api/src/config/app.ts` for Hono).
4. Add or update unit tests in `apps/web/src/shared/config/test/<name>.test.ts`.
5. Import concrete config modules such as `@/shared/config/app` or `@/shared/config/chains`.

## Review Checklist

- `zod` is not reachable from `@repo/config/web/client` or `apps/web/src/shared/config/**`.
- `apps/web/next.config.ts` imports `'@repo/config/web/server'`.
- Config modules stay domain-agnostic and do not import from `src/domains`.
- Colocated tests in `test/*.test.ts` cover added config modules.

## References

- `apps/web/src/shared/config/README.md`
- `packages/config/README.md`
