# EVM DApp Starter

Full-stack EVM DApp monorepo template built with Next.js App Router, RainbowKit, wagmi,
viem, Hono, Turborepo, and Vite Plus.

> Documentation in this repository describes **directory responsibilities, boundaries, and usage conventions**. Keep README files focused on stable architecture rules rather than feature changelogs or file-by-file inventories.

## Workspaces

| Workspace                                 | Entry points                                                                    | Responsibility                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [@repo/web](apps/web/src/app/README.md)   | `src/app/layout.tsx`, `src/app/**/page.tsx`                                     | Next.js App Router UI, wallet connection, chain interactions and domains  |
| [@repo/api](apps/api/README.md)           | `src/server.ts`, `src/app.ts`                                                   | Standalone Hono HTTP API under `/api` with structured logs and validation |
| [@repo/config](packages/config/README.md) | `@repo/config/web/client`, `@repo/config/web/server`, `@repo/config/api/server` | Single `process.env` reader and startup Zod validation for each runtime   |

## Quick start

Use Node.js 24 (`>=24.11.0`) and pnpm `12.31.0` from [package.json](package.json).
Install dependencies with pnpm. Run the root scripts with Vite+ (`vp`), as CI does.
If the CLI is only installed locally, use `pnpm exec vp` in place of `vp`.

```sh
pnpm install --frozen-lockfile
vp run dev
```

Common workspace commands (run from the repository root):

| Command            | Purpose                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| `vp run dev`       | Start Web (`:2233`) and API (`:2222`) with root `.env.development`         |
| `vp run web:dev`   | Start only the Next.js Web workspace                                       |
| `vp run api:dev`   | Start only the Hono API workspace                                          |
| `vp run build`     | Build the Web production bundle with root `.env.production`                |
| `vp run api:start` | Start the API from TypeScript source with root `.env.production`           |
| `vp run check`     | Run formatting, Oxlint, and type-aware TypeScript checks across workspaces |
| `vp run test`      | Run all colocated Vitest suites with the root `.env.development` file      |
| `vp run knip`      | Detect unused files, dependencies, and exports                             |

## Shared workspace settings

- Manage shared dependency versions in the [pnpm catalog](pnpm-workspace.yaml). Use `catalog:` in each consuming manifest.
- All workspaces inherit [base TypeScript options](tsconfig.base.json). API and Config also inherit the [Node.js options](tsconfig.node.json). Keep Next.js settings in Web.
- [Vitest defaults](vitest.shared.ts) define test discovery, setup, and coverage reporting. Each workspace configures its own coverage paths and plugins.

## Environment configuration

| Variable                                | Required by | Purpose                                                                         |
| --------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_ENVIRONMENT`               | Web and API | Selects `development` or `production` (controls active chains and logging mode) |
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | Web         | WalletConnect Cloud project ID (32 hexadecimal characters)                      |
| `NEXT_PUBLIC_API_BASE_URL`              | Web (opt.)  | Base URL for `/api` requests; defaults to same-origin `/api` when omitted       |
| `API_PORT`                              | API         | HTTP listening port (`1`–`65535`)                                               |
| `API_CORS_ORIGINS`                      | API         | Comma-separated HTTP(S) origins or a single `*` in development                  |
| `API_SERVICE_NAME`                      | API (opt.)  | Service identifier attached to structured API logs                              |

Environment rules:

- Root `.env*` files are loaded via `dotenvx`; never create `.env*` files inside `apps/*` or `packages/*`. See [configuration sources](packages/config/README.md#configuration-sources).
- `packages/config/src/env.ts` is the **only** file allowed to read `process.env` (enforced by Oxlint).
- Static code configuration, including supported chains, RPC fallback lists, and contract addresses, belongs in typed TypeScript config modules under `apps/web/src/shared/config/`, not in `.env*`. The `fallback` rule applies only to RPC fallback transport configuration, which stays in the static chain modules.
- Production startup requires explicit HTTP(S) origins for `API_CORS_ORIGINS`. Use the Web origin without a path, credentials, query or fragment.

## Web architecture

`apps/web/src` enforces unidirectional dependencies: `app -> widgets -> domains -> shared`.

Root [Oxlint overrides](vite.config.ts) restrict static imports across these layers and between
applications. Domain components use hooks for HTTP and wallet actions. RainbowKit presentation
hooks and pure viem utilities can be used in wallet components.

| Directory                                     | Responsibility                                                                                                                                                                                                  |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [src/app](apps/web/src/app/README.md)         | Thin Next.js route entries, metadata, root layout, and framework error boundaries                                                                                                                               |
| [src/widgets](apps/web/src/widgets/README.md) | Cross-domain layout blocks (such as Header, Sidebar, and Footer)                                                                                                                                                |
| [src/domains](apps/web/src/domains/README.md) | Self-contained business domains colocating `components`, `hooks`, `api`, `store`, `abis`, `types`, and `utils`                                                                                                  |
| [src/shared](apps/web/src/shared/README.md)   | Domain-agnostic [UI](apps/web/src/shared/ui/README.md), [config](apps/web/src/shared/config/README.md), [infrastructure](apps/web/src/shared/lib/README.md), and [styles](apps/web/src/shared/styles/README.md) |

## API architecture

`apps/api/src` separates server lifecycle, global Hono middleware, and feature modules (`controller -> schema / service`). Pure-frontend projects can leave `apps/api` dormant (`vp run web:dev`) or delete `apps/api` without breaking Web builds or pre-commit checks. See [apps/api/README.md](apps/api/README.md).

## Conventions and quality gates

- **Concrete imports**: Import concrete file paths directly; never create `index.ts` barrel exports.
- **Unified error contract**: Both Hono and Next.js `withResponse` return `{ success: false, error: { code, message, details? } }`, which `apiRequest` maps to `ApiRequestError`. Do not add local `try`/`catch` masking in feature code.
- **Colocated testing**: Place Vitest tests in `test/<name>.test.ts` beside pure functions, configs, stores, HTTP helpers, and API handlers (running in Node without browser rendering).
- **Automated gates**: [Lefthook](lefthook.yml) and [Commitlint](commitlint.config.cjs) guard local commits; GitHub Actions runs [CI](.github/workflows/ci.yml) and [React Doctor](.github/workflows/react-doctor.yml) on pull requests and `main`.
- **Agent rules**: [AGENTS.md](AGENTS.md) contains the project rules and maps tasks to six [specialized skills](.agents/skills). Load only the skills relevant to the change. Next.js manages its own ignored local copy in `apps/web`.
