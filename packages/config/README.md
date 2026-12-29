# Shared configuration

The private `config` package exposes three TypeScript entry points through
[package.json](package.json). Each application imports the entry for its runtime.

| Import                                   | Consumer                                                        | Responsibility                                                                                        |
| ---------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`config/web/client`](src/web/client.ts) | [Web configuration](../../apps/web/src/shared/config/README.md) | Exposes the app name, environment, WalletConnect project ID and optional API base URL to browser code |
| [`config/web/server`](src/web/server.ts) | [Next.js config](../../apps/web/next.config.ts)                 | Validates the Web environment with Zod when the module loads                                          |
| [`config/api/server`](src/api/server.ts) | [API config](../../apps/api/src/config/app.ts)                  | Validates the environment, listening port, CORS origins and optional service name                     |

[env.ts](src/env.ts) is the single module in the repository allowed to read
`process.env` (enforced by Oxlint). [web/env.ts](src/web/env.ts) and
[api/env.ts](src/api/env.ts) select the fields each application uses.
[shared/environment.ts](src/shared/environment.ts) defines the allowed environment
names and the `Environment` type. The browser entry imports only the Web values and
types. Server entry points own the Zod schemas.

## Configuration sources

| Process                                                      | Source                                                                          | Local override                                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Development & tests (`dev`, `test*`, `*:dev`, `*:test`)      | Root [scripts](../../package.json) inject root `.env.development` via `dotenvx` | Root `.env.development.local`                                         |
| Local build & start (`build`, `start`, `*:build`, `*:start`) | Root [scripts](../../package.json) inject root `.env.production` via `dotenvx`  | Root `.env.production.local` or variables set in the shell / platform |

Existing shell and platform environment variables always take highest precedence over
`.env*` files, and `*.local` files override their base `.env.<mode>` counterparts.
The repository tracks shared non-secret defaults in the two root environment files and
ignores `*.local` and `.env.keys`. Workspace directories under `apps/*` contain no
`.env*` files or symlinks.

[Turbo](../../turbo.json) passes the application variables to development and start
tasks, and fingerprints the public Web values in the build cache key.
See the [variable reference](../../README.md#environment-configuration) for required values.
