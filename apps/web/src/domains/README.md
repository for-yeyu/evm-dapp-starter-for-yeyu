# Business Domains (`apps/web/src/domains`)

`src/domains` organizes product features by business capability rather than technical
layer. Each domain colocates its UI components, React Query and wagmi hooks, HTTP
request functions, Zustand stores, contract ABIs, types, and pure helpers.

## Domain directory layout

Create only the folders and files a domain actually needs. Never create empty placeholder
directories or `index.ts` barrel exports.

```text
apps/web/src/domains/<domain>/
  components/   # Page composition entry (<domain>-page.tsx) and kebab-case child components
  hooks/        # Focused React Query hooks (use-*.ts) and wagmi/viem web3 hooks
  api/          # Typed HTTP request functions using apiRequest or httpRequest (+ test/)
  store/        # Domain Zustand stores and runtime watchers (+ test/)
  types/        # Shared domain and API contracts
  abis/         # Domain-specific contract ABIs
  utils/        # Pure domain helper functions (+ test/)
```

## Internal boundaries and data flow

Client components must never call `fetch`, `ky`, `apiRequest`, or `httpRequest` directly,
and must not inline monolithic page logic in `<domain>-page.tsx`.

1. **Page composition**: Keep `<domain>-page.tsx` as a clean composition entry and split sections or stateful blocks into focused kebab-case files in `components/`.
2. **HTTP reads and writes**: `components/*` -> `hooks/*` (`useQuery` / `useMutation`) -> `api/*` (`apiRequest` / `httpRequest`).
3. **Wallet and chain actions**: `components/*` -> focused `hooks/*` over wagmi/viem. Keep contract simulation, transaction submission, and receipt tracking in separate single-responsibility hooks, and never route RPC calls through `api/`.
4. **Client state**: Use Zustand (`store/`) when distant components share client state; do not introduce React Context for domain state.
5. **Query keys and errors**: Prefix React Query keys with the domain and resource (for example `['swap', 'quote', { chainId, account }]`). Let `QueryCache` and `MutationCache` report errors to `errorStore` without local `try`/`catch` masking; if a form renders inline feedback for a `BaseError`, set `error.handled = true` synchronously in `onError`.

Wallet hooks subscribe directly to wagmi. `useWalletNetwork` compares the configured active chain
with the connector's actual chain so the user can switch back from an unsupported network.
Keep independent application preferences in Zustand and let wagmi own wallet connection state.

Cross-domain rules:

- Keep code inside its owning domain until at least two domains genuinely need a domain-agnostic primitive (promote to [src/shared](../shared/README.md) only then).
- Foundational capability domains (such as `wallet`) may expose concrete store or component modules to feature domains and layout widgets, while feature domains must avoid circular imports.

## URL resolution

Domain `api/*` modules must use transport helpers from [shared/lib/http/ky.ts](../shared/lib/http/ky.ts):

| Helper        | When to use         | Behavior                                                                                                                                                                     |
| ------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apiRequest`  | `/api/**` endpoints | Prepends `${apiConfig.apiBaseUrl}/api` when `NEXT_PUBLIC_API_BASE_URL` is configured, or same-origin `/api` when omitted. Maps structured error bodies to `ApiRequestError`. |
| `httpRequest` | External HTTP APIs  | Sends the supplied full URL and `ky` options without `/api` prefixing. Maps timeouts and HTTP failures to `TimeoutError` and `HttpRequestError`.                             |
