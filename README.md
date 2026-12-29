# EVM DApp Starter

The Web app renders a Next.js home page with wallet connection and network selection.
A separate Hono service exposes an HTTP API. Both applications import configuration
from the same workspace package.

## Workspaces

| Workspace                           | Entry points                                                                                     | Responsibility                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| [Web](apps/web/src/app/README.md)   | [Root layout](apps/web/src/app/layout.tsx) and [home page](apps/web/src/app/%28home%29/page.tsx) | App Router, React UI, RainbowKit and wagmi                          |
| [API](apps/api/README.md)           | [Node server](apps/api/src/server.ts) and [Hono app](apps/api/src/app.ts)                        | HTTP routes under `/api` and JSON error responses                   |
| [Config](packages/config/README.md) | [Package exports](packages/config/package.json)                                                  | Public Web settings and server-side validation for each application |

## Local development

Use Node.js 24 and pnpm 12.31.0. The [root manifest](package.json) sets a minimum Node.js
version of 22.22.1. The [Web workspace](apps/web/package.json) selects Node.js 24.x.

Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Turborepo starts both applications. Use `pnpm run web:dev` or `pnpm run api:dev` to
start one workspace. With the shared development settings, the endpoints are
[Web](http://localhost:2233/) and [API health](http://localhost:2222/api/health).

Web and API run on separate origins. See [URL resolution](apps/web/src/domains/README.md#url-resolution)
for how the Web client resolves `/api` paths.

## Environment configuration

| Variable                                | Required by | Purpose                                                                                                                  |
| --------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_ENVIRONMENT`               | Web and API | Selects `development` or `production`. Web uses it to choose [supported networks](apps/web/src/shared/config/README.md). |
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | Web         | WalletConnect project ID, 32 hexadecimal characters                                                                      |
| `NEXT_PUBLIC_API_BASE_URL`              | Web (opt.)  | Optional base URL for `/api` requests; defaults to same-origin `/api` when omitted                                       |
| `API_PORT`                              | API         | Listening port, an integer from 1 to 65535                                                                               |
| `API_CORS_ORIGINS`                      | API         | Allowed CORS origins, comma-separated URLs or `*`                                                                        |
| `API_SERVICE_NAME`                      | API (opt.)  | Optional service name attached to structured API logs                                                                    |

The root `.env.development` and `.env.production` files contain shared, non-secret settings.
For local overrides and file locations, see [configuration sources](packages/config/README.md#configuration-sources).

Deploy Web and API as separate processes. Supply the Web variables at build time and
when starting the Next.js server. Next.js embeds public values in the browser bundle,
so changing them requires a new build. Supply the API variables when starting the Node
server. Both deployments can use environment variables supplied by the platform.

## Web architecture

`apps/web/src` uses a domain-colocated structure with four top-level directories: `app`, `widgets`, `domains`, and `shared`.

| Area                                                       | Responsibility                                                                         |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [App Router](apps/web/src/app/README.md)                   | Thin URL mapping, metadata, root layout and error boundaries                           |
| [Widgets](apps/web/src/widgets/README.md)                  | Cross-domain layout blocks (such as Header, Sidebar and Footer)                        |
| [Domains](apps/web/src/domains/README.md)                  | Self-contained business domains colocating components, hooks, HTTP requests and stores |
| [Shared UI](apps/web/src/shared/ui/README.md)              | Global providers and shadcn primitives                                                 |
| [Shared Config](apps/web/src/shared/config/README.md)      | App identity, environment and supported EVM chains                                     |
| [Shared Infrastructure](apps/web/src/shared/lib/README.md) | HTTP clients, wagmi config, global error handling and utilities                        |
| [Shared Styles](apps/web/src/shared/styles/README.md)      | Global CSS, theme variables and fonts                                                  |

## API architecture

`apps/api/src` separates Hono composition, shared HTTP/logging infrastructure, and feature modules. Pure-frontend projects can either leave `apps/api` dormant (`pnpm run web:dev`) or delete `apps/api` directly.

| Area                                                  | Responsibility                                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [Entrypoints](apps/api/README.md)                     | `server.ts` graceful shutdown listener and `app.ts` middleware/route assembly          |
| [Modules](apps/api/README.md#adding-a-feature-module) | Feature controllers, services, schemas and colocated `honoApp.request()` tests         |
| [HTTP & Logger](apps/api/README.md#error-responses)   | Request IDs, structured logs, `AppError` JSON responses and `zValidator` input adapter |

## Workspace tooling

[pnpm](pnpm-workspace.yaml) defines workspace membership and shared tool versions.
[Turborepo](turbo.json) schedules workspace scripts. The application workspaces use
Vite Plus for formatting, linting, type checks and Vitest. [Lefthook](lefthook.yml)
runs both applications' type checks and the [staged file checks](vite.config.ts)
before a commit. [Commitlint](commitlint.config.cjs) checks the commit message.
GitHub Actions runs [CI](.github/workflows/ci.yml) (production build, formatting,
linting, type checks, [Knip](knip.json) and unit tests) alongside
[React Doctor](.github/workflows/react-doctor.yml) on pull requests and `main`.

Vitest runs in Node. Tests live in a `test/` directory beside the source module and
use the source filename with a `.test.ts` suffix. For example,
[the HTTP transport](apps/web/src/shared/lib/http/ky.ts) has
[transport tests](apps/web/src/shared/lib/http/test/ky.test.ts). The test scope covers
functions and HTTP behavior without rendering components or launching a browser.
