# Business Domains

`apps/web/src/domains` organizes features by business capability rather than technical
layer. Each domain colocates its UI components, React Query and wagmi hooks, HTTP
request functions, Zustand stores, contract ABIs and shared types.

## Domain layout

Create only the folders and files a domain actually needs. Do not create empty
template folders or `index.ts` barrel exports.

```text
apps/web/src/domains/<domain>/
  components/   # Page composition entry (<domain>-page.tsx) and kebab-case section components
  hooks/        # React Query hooks and focused wagmi/viem chain hooks
  api/          # Typed HTTP request functions using apiRequest or httpRequest
  store/        # Domain Zustand store and runtime watchers
  types/        # Shared domain and API contracts
  abis/         # Domain-specific contract ABIs
  utils/        # Pure domain helper functions
```

## Included domains

| Domain   | Modules                                                                                                                                                                                                                                     | Responsibility                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `home`   | [HomePage](home/components/home-page.tsx)                                                                                                                                                                                                   | Home page composition entry rendered by `/`                                                                    |
| `wallet` | [Connect](wallet/components/connect.tsx), [SwitchChain](wallet/components/switch-chain.tsx), [AccountIcon](wallet/components/account-icon.tsx), [evmStore](wallet/store/evm-store.ts), [initializeEvmStore](wallet/store/init-evm-store.ts) | Wallet connection modal, disconnect action, network selector, avatar and reactive wagmi connection/chain state |

## Data flow within a domain

Client components never call HTTP endpoints or `ky` directly.

1. **HTTP reads and writes**: `components/*` -> `hooks/*` (`useQuery` / `useMutation`) -> `api/*` (`apiRequest` / `httpRequest`).
2. **Wallet and chain actions**: `components/*` -> focused `hooks/*` over wagmi/viem (keeping simulation, submission and receipt tracking separate).

Start React Query keys with the domain and resource (for example `['swap', 'quote', { chainId, account }]`).
When a form renders its own feedback for a project `BaseError`, set `handled = true` on
that error instance synchronously in `onError` so the global toast handler skips it.

## URL resolution

HTTP request functions import transport helpers from [shared/lib/http/ky.ts](../shared/lib/http/ky.ts).

| Helper        | URL behavior                                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `httpRequest` | Sends the supplied URL and ky options. Use a full URL for a separate HTTP origin.                                                                                                   |
| `apiRequest`  | Supplies `${apiConfig.apiBaseUrl}/api` when `NEXT_PUBLIC_API_BASE_URL` is set, or `/api` on the browser's origin when omitted. Converts structured API errors to `ApiRequestError`. |

With the development settings, Web runs on port 2233, [Hono](../../../api/README.md)
serves `GET /api/health` on port 2222, and `.env.development` sets
`NEXT_PUBLIC_API_BASE_URL=http://localhost:2222` so `apiRequest({ url: 'health' })`
reaches Hono directly over CORS. Leave `NEXT_PUBLIC_API_BASE_URL` unset when serving
`/api` from the same origin (such as a reverse proxy or Next.js route handlers).
