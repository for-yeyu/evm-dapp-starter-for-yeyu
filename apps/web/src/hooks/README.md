# Feature hooks

This directory defines the conventions for adding feature hooks. The shared
[QueryClient](../lib/http/react-query.ts) and [wallet store hook](../lib/common/web3/evm-store.ts)
live in `src/lib`. There are no feature-specific hook modules here.

## HTTP queries and mutations

React components access HTTP data through hooks. Mirror the domain and operation
from the [request layer](../api/README.md) so callers can find both sides of a request.

| Hook path under `src/hooks` | Request path under `src/api` | Responsibility                                                             |
| --------------------------- | ---------------------------- | -------------------------------------------------------------------------- |
| `api/<domain>/query/`       | `<domain>/query/`            | Use `useQuery` for reads and expose loading, data and error state          |
| `api/<domain>/mutation/`    | `<domain>/mutation/`         | Use `useMutation` for writes and refresh affected cache entries on success |

Start query keys with the domain and resource. Include serializable parameters that
affect the result, including the normalized account and chain ID for wallet-specific
data. Set `enabled: false` until all required inputs are available. Avoid duplicate submissions
while a mutation is pending.

## Wallet and chain operations

Use focused hooks under `web3/` for new wallet actions and contract interactions.
Use wagmi and viem directly with the existing providers. Separate simulation,
submission and receipt tracking. Capture the account and chain at submission and
refresh their cached reads after a successful receipt.

The [header controls](../ui/README.md#wallet-controls) read `useEvmStore` and call
the SDK for connection and network actions.

## Error feedback

Query and mutation failures reach the [global error handler](../lib/README.md#error-handling).
When a form displays its own message for a project `BaseError`, set `handled = true` on
that same instance synchronously in `onError`. The global handler checks the flag
before showing a toast. SDK errors can be converted to new instances, so leave their
notifications to the global handler.
