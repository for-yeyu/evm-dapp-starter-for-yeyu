# Shared infrastructure

The Web application shares one React Query client, a wagmi configuration and a global
error store. [Providers](../ui/providers/providers.tsx) connects these modules to the
React tree.

## Web3 client

[wagmi.ts](web3/wagmi.ts) builds viem HTTP clients for the
[configured chains](../config/README.md#network-selection), initializes RainbowKit
connectors in the browser and converts wagmi/viem exceptions into project EVM errors.
Reactive connection and chain state lives in the
[wallet domain](../../domains/wallet/store/evm-store.ts).

## HTTP and caching

[ky.ts](http/ky.ts) provides the [JSON request helpers](../../domains/README.md#url-resolution)
and converts structured `{ success: false, error }` responses into `ApiRequestError`.
[react-query.ts](http/react-query.ts) configures a 60-second stale time for queries,
disables query retries and hashes query keys with viem's `stringify`.

[withResponse](http/next.ts) wraps Next.js route handlers and emits the same error
envelope as the [Hono service](../../../../api/README.md#error-responses).

| Next.js handler outcome           | HTTP status | JSON body                                                                                                                                  |
| --------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Success                           | 200         | Handler result                                                                                                                             |
| `BaseError` with `needFix: false` | 400         | `{"success":false,"error":{"code":error.name,"message":error.message,"details":publicData}}` (omits `details` when `publicData` is `null`) |
| Other exception                   | 500         | `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"Internal server error"}}`                                             |

The wrapper logs unexpected exceptions on the server. It keeps `BaseError.data` and
`cause` private. Only use `needFix: false` for client-safe names and messages.

## Error handling

1. React Query's query and mutation caches report failures to
   [errorStore](errors/error-store.ts). [initializeErrorStore](runtime/init-error-store.ts)
   also forwards browser errors and unhandled rejections carrying an `Error`.
2. The store calls `convertMaybeEvmError` to translate recognized wagmi and viem
   errors into project errors.
3. [ErrorHandler](../ui/providers/error-handler.tsx) consumes and clears the stored
   error. It logs diagnostics and schedules a toast for an unhandled
   [BaseError](errors/base.ts). It suppresses repeated messages for one second.

## Utilities and assets

- [formatters.ts](utils/formatter/formatters.ts) formats numbers, text and time.
- [misc.ts](utils/formatter/misc.ts) converts token amounts between decimal strings
  and raw integers and provides the `notNullish` type guard.
- [cn.ts](utils/cn.ts) exposes `cn` for class name composition.
- `abis/` is reserved for shared cross-domain contract ABIs (domain-specific ABIs live
  inside `src/domains/<domain>/abis/`).
