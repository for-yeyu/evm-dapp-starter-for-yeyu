# Web Configuration (`apps/web/src/shared/config`)

`src/shared/config` exposes typed, browser-safe runtime configuration to domains,
widgets, and shared infrastructure. Environment-backed settings are validated at
Next.js startup/build by `import '@repo/config/web/server'` in [next.config.ts](../../../next.config.ts)
and read at runtime from `@repo/config/web/client`.

## Modules by concern

| Module                           | Responsibility                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| [app.ts](app.ts)                 | Application display name and WalletConnect project ID                                       |
| [api.ts](api.ts)                 | Optional `apiBaseUrl` consumed by `apiRequest` for `/api` endpoint resolution               |
| [environment.ts](environment.ts) | Active `Environment` (`development` or `production`)                                        |
| [chains.ts](chains.ts)           | `ChainId`, environment-scoped supported EVM chains, and static multi-endpoint fallback RPCs |

## How to configure and extend

1. **Chains, RPC endpoints, and static protocol constants**:
   - Edit `chains.ts` directly (or add a focused concern module such as `contracts.ts`).
   - Every `ChainId` entry in `chains.ts` must define its `chains` metadata and `rpcUrls` fallback array (`satisfies Record<ChainId, readonly [string, ...string[]]>`). Do not move static RPC lists or contract addresses into `.env*`.
2. **Environment-backed settings**:
   - Never read `process.env` here; wire deployment-varying variables through [packages/config](../../../../../packages/config/README.md) first, then expose them from a focused module in this directory.
   - Never import `zod` or server-only modules into browser-reachable config files.
   - Only create a `server.ts` (with `import 'server-only'`) if a local Next.js server component or route handler genuinely requires a private Web-only secret.
3. **Testing**:
   - Cover config modules with colocated Vitest unit tests under `test/<name>.test.ts`.
