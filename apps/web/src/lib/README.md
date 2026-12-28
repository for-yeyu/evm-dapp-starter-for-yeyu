# Web infrastructure

The Web application shares one React Query client, a wagmi configuration and two
Zustand stores. [Providers](../ui/components/providers/index.tsx) connects these
modules to the React tree.

## Wallet state

[wagmi.ts](common/web3/wagmi.ts) builds viem HTTP clients for the
[configured chains](../configs/README.md#network-selection) and initializes RainbowKit
connectors in the browser.

[initializeEvmStore](runtime/init-evm-store.ts) reads the initial wagmi connection
and chain, then subscribes to changes. It writes to [evmStore](common/web3/evm-store.ts).

| Field              | Meaning                                                                             |
| ------------------ | ----------------------------------------------------------------------------------- |
| `chainId`          | Selected supported chain. An unsupported ID resolves to the first configured chain. |
| `connectorChainId` | Chain reported by the wallet connection                                             |
| `connectorAccount` | Address reported by the wallet connection                                           |

Components select individual fields through `useEvmStore`. Both runtime initializers
count active subscriptions and release their watchers or listeners when the last
consumer unmounts.

## HTTP and caching

[ky.ts](http/ky.ts) provides the [JSON request helpers](../api/README.md).
[react-query.ts](http/react-query.ts) configures a 60-second stale time for queries,
disables query retries and hashes query keys with viem's `stringify`.

[withResponse](http/next.ts) is a helper for Next.js route handlers. The
[Hono service](../../../api/README.md#error-responses) has its own response contract.

| Next.js handler outcome           | HTTP status | JSON body                                                                      |
| --------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| Success                           | 200         | Handler result                                                                 |
| `BaseError` with `needFix: false` | 400         | The error's `name` and `message`, plus `data` set to `publicData`              |
| Other exception                   | 500         | `{"name":"InternalServerError","message":"Internal Server Error","data":null}` |

The wrapper logs unexpected exceptions on the server. It keeps `BaseError.data` and
`cause` private. Only use `needFix: false` for client-safe names and messages.

## Error handling

1. React Query's query and mutation caches report failures to
   [errorStore](common/errors/error-store.ts). [initializeErrorStore](runtime/init-error-store.ts)
   also forwards browser errors and unhandled rejections carrying an `Error`.
2. The store calls `convertMaybeEvmError` to translate recognized wagmi and viem
   errors into project errors.
3. [ErrorHandler](../ui/components/providers/error-handler.tsx) consumes and clears
   the stored error. It logs diagnostics and schedules a toast for an unhandled
   [BaseError](common/errors/base.ts). It suppresses repeated messages for one second.

See [hook feedback](../hooks/README.md#error-feedback) for inline form errors.

## Utilities and assets

- [formatters.ts](utils/formatter/formatters.ts) formats numbers, text and time.
- [misc.ts](utils/formatter/misc.ts) converts token amounts between decimal strings
  and raw integers and provides the `notNullish` type guard.
- [utils/shadcn](utils/shadcn/index.ts) exposes `cn` for class name composition.
- `abis/` is reserved for contract ABIs.
