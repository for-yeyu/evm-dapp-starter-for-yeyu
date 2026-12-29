# Shared Infrastructure (`apps/web/src/shared/lib`)

`src/shared/lib` provides the foundational Web3, HTTP, caching, error-reporting, and
utility modules wired into the application provider composition and domain modules.

## Directory layout

- `web3/wagmi.ts`: SSR-enabled `wagmiConfig`, `createChainTransport` (building viem RPC fallback or HTTP transports from `chainConfig.rpcUrls`), and RainbowKit browser connectors.
- `http/ky.ts`: `apiRequest` (for `/api/**`) and `httpRequest` (for external HTTP APIs).
- `http/next.ts`: `withResponse` wrapper for local Next.js route handlers.
- `http/react-query.ts`: shared `queryClient` (60s stale time, retries disabled, viem `stringify` key hashing, and global cache error forwarding).
- `errors/` & `runtime/`: `BaseError` hierarchy (`TimeoutError`, `HttpRequestError`, `ApiRequestError`, EVM errors), `errorStore`, and browser `error` / `unhandledrejection` listeners.
- `utils/`: pure cross-domain formatters/helpers and `cn.ts` (shadcn class merge helper).
- `abis/`: cross-domain contract ABIs shared by multiple domains (single-domain ABIs belong in `src/domains/<domain>/abis/`).

## HTTP and unified error contract

`httpRequest` requires a URL. `apiRequest` accepts a path relative to the API prefix and
targets the API root when the path is omitted. Both helpers decode JSON by default.
For other formats, supply a reader such as `parseResponse: (response) => response.text()`.
HEAD requests and HTTP 204 or 205 responses skip decoding and return `undefined`.
Use a mutation for operations with no response data. Query functions must return defined data.

Pass the query's `signal` through to the request. Cancellation preserves the abort reason,
and React Query skips global error reporting for `AbortError`. Both `HttpRequestError` and
`ApiRequestError` expose the response's `x-request-id` as `requestId` when available.

Both [withResponse](http/next.ts) and the [Hono API](../../../../api/README.md#error-responses)
emit the same error JSON envelope, which `apiRequest` parses into `ApiRequestError`:

| Outcome                                 | HTTP status | Response envelope                                                                                                            |
| --------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Success                                 | `200`       | JSON handler result                                                                                                          |
| Expected `BaseError` (`needFix: false`) | `400`       | `{"success":false,"error":{"code":error.name,"message":error.message,"details":publicData}}` (`details` omitted when `null`) |
| Unexpected or `needFix: true` error     | `500`       | `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"Internal server error"}}`                               |

Keep sensitive diagnostics in `BaseError.data` / `cause` (logged server-side only) and
put only client-safe fields in `publicData`.

## Error handling

1. `QueryCache`, `MutationCache`, and `initializeErrorStore` forward failures to `errorStore`.
2. `errorStore` uses [normalizeEvmError](errors/normalize-evm-error.ts) to classify wagmi and viem errors, including nested user rejections, without initializing wallet connectors or RPC clients.
3. `ErrorHandler` logs diagnostics and displays a deduplicated toast for unhandled `BaseError` instances (`error.handled === false`).

## Modification rules

1. Treat `errors/`, `http/`, `runtime/`, `web3/`, and `utils/cn.ts` as stable cross-domain infrastructure; do not modify `utils/cn.ts` or alter transport/error contracts during routine feature work.
2. Never import from `src/domains/**` or `src/widgets/**` inside `src/shared/lib/**`.
3. Cover pure utilities, transport logic, and error classes with colocated unit tests in nested `test/<name>.test.ts` files.
