# Shared configuration

The private `config` package exposes three TypeScript entry points through
[package.json](package.json). Each application imports the entry for its runtime.

| Import                                   | Consumer                                                  | Responsibility                                                                           |
| ---------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`config/web/client`](src/web/client.ts) | [Web configuration](../../apps/web/src/configs/README.md) | Exposes the app name, environment and WalletConnect project ID to browser code           |
| [`config/web/server`](src/web/server.ts) | [Next.js config](../../apps/web/next.config.ts)           | Validates the Web environment with Zod when the module loads                             |
| [`config/api/server`](src/api/server.ts) | [API server](../../apps/api/src/server.ts)                | Validates the environment and converts the port to an integer before the listener starts |

[env.ts](src/env.ts) reads `process.env`. [web/env.ts](src/web/env.ts) and
[api/env.ts](src/api/env.ts) select the fields each application uses.
[shared/environment.ts](src/shared/environment.ts) defines the allowed environment
names and the `Environment` type. The browser entry imports only the Web values and
types. Server entry points own the Zod schemas.

## Configuration sources

| Process                              | Source                                                                                       | Local override                                        |
| ------------------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Web development                      | Next.js follows `apps/web/.env.development` to the root `.env.development`                   | `apps/web/.env.development.local`                     |
| API development                      | The Node [development script](../../apps/api/package.json) reads the root `.env.development` | Root `.env.development.local`                         |
| Web build, Web server and API server | Environment supplied to each process                                                         | Set the variables in the shell or deployment platform |

Existing shell values take precedence over development files. The repository tracks
shared settings in the two root environment files and ignores `*.local` overrides.
Production scripts do not load the repository root `.env.production` automatically.

[Turbo](../../turbo.json) passes the application variables to development and start
tasks. The two public Web values contribute to the build cache key.
See the [variable reference](../../README.md#environment-configuration) for required values.
