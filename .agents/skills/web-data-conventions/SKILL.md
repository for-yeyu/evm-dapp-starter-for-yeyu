---
name: web-data-conventions
description: Use when building Web domain request functions, React Query hooks, wallet and contract actions, or Zustand stores.
---

# Web domain data

Work under `apps/web/src/domains/<domain>`. Keep small hook and request directories flat.
Group by query, mutation or Web3 only when the domain grows.

## HTTP requests

- Put typed request functions in `api/<action>.ts`. Use `@/shared/lib/http/ky` and keep
  transport setup out of components. Share contracts in `types/` when other modules need them.
- Use `apiRequest` for internal endpoints. Pass a path such as `profile` relative to
  the API prefix. Omit `url` to request the API root.
- Use `httpRequest` with a full URL for external services. JSON is the default.
  Supply `parseResponse` for other formats.
- Wrap requests in `hooks/use-*.ts` using `useQuery` or `useMutation`. Forward the query
  signal through the request function for cancellation. A query must return defined data.
  Use mutations for operations that return no content.

## Cache and feedback

- Start query keys with the domain and resource. Include all inputs affecting the result,
  for example `['swap', 'quote', { chainId, account, amount }]`. Use stable serializable values.
  Keep functions, class instances and `Date` objects out of keys.
- Gate queries with `enabled` until required inputs or wallet state are available.
  After an HTTP mutation succeeds, update or invalidate only affected keys.
- Let the global query and mutation caches report errors. Avoid duplicate toasts.
  When a form handles a `BaseError` inline, set `error.handled = true` synchronously
  in its error callback.

## Wallet and transactions

- Subscribe to wagmi through focused domain hooks. Reuse the shared QueryClient and avoid
  wrapping wagmi hooks in another query or mirroring connection state in a store.
- Distinguish the configured active network from the connector's actual chain.
  `wallet/hooks/use-wallet-network.ts` keeps unsupported wallets able to switch networks.
- Use mutation pending state to guard repeated disconnect and switch actions.
  Keep signing, simulation and contract calls out of HTTP request modules.
- Separate simulation, submission and receipt tracking. Capture the account and chain
  at submission. A hash identifies a pending transaction. Refresh reads only after a
  confirmed successful receipt, scoped to the original account and chain.
- Keep domain ABIs in `abis/`. Use `store/` for independent client state shared by distant
  consumers, such as application preferences. Return only the state and actions a caller needs.
