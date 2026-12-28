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

Web and API run on separate origins. See [URL resolution](apps/web/src/api/README.md#url-resolution)
for how the Web client resolves `/api` paths.

## Environment configuration

| Variable                                | Required by | Purpose                                                                                                            |
| --------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_ENVIRONMENT`               | Web and API | Selects `development` or `production`. Web uses it to choose [supported networks](apps/web/src/configs/README.md). |
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | Web         | WalletConnect project ID, 32 hexadecimal characters                                                                |
| `API_PORT`                              | API         | Listening port, an integer from 1 to 65535                                                                         |

The root `.env.development` and `.env.production` files contain shared, non-secret settings.
For local overrides and file locations, see [configuration sources](packages/config/README.md#configuration-sources).

Deploy Web and API as separate processes. Supply the Web variables at build time and
when starting the Next.js server. Next.js embeds public values in the browser bundle,
so changing them requires a new build. Supply the API variables when starting the Node
server. Both deployments can use environment variables supplied by the platform.

## Web architecture

| Layer                                           | Responsibility                                                  |
| ----------------------------------------------- | --------------------------------------------------------------- |
| [App Router](apps/web/src/app/README.md)        | URL mapping, metadata, root layout and error pages              |
| [UI](apps/web/src/ui/README.md)                 | Page composition, header controls and providers                 |
| [Hooks](apps/web/src/hooks/README.md)           | Conventions for feature queries, mutations and wallet actions   |
| [HTTP requests](apps/web/src/api/README.md)     | Request contracts and transport selection                       |
| [Configuration](apps/web/src/configs/README.md) | App identity, environment and supported chains                  |
| [Infrastructure](apps/web/src/lib/README.md)    | HTTP clients, wallet state, global error handling and utilities |
| [Styles](apps/web/src/styles/README.md)         | Global CSS, theme variables and fonts                           |

## Workspace tooling

[pnpm](pnpm-workspace.yaml) defines workspace membership and shared tool versions.
[Turborepo](turbo.json) schedules workspace scripts. The application workspaces use
Vite Plus for formatting, linting, type checks and Vitest. [Lefthook](lefthook.yml)
runs both applications' type checks and the [staged file checks](vite.config.ts)
before a commit. [Commitlint](commitlint.config.cjs) checks the commit message.

Vitest runs in Node. Tests live in a `test/` directory beside the source module and
use the source filename with a `.test.ts` suffix. For example,
[the HTTP transport](apps/web/src/lib/http/ky.ts) has
[transport tests](apps/web/src/lib/http/test/ky.test.ts). The test scope covers
functions and HTTP behavior without rendering components or launching a browser.
