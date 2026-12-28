# Web HTTP requests

This directory defines the conventions for Web request functions. The transport
implementation lives in [lib/http/ky.ts](../lib/http/ky.ts). The Web app has no
feature request modules or calls to the Hono health endpoint.

## Request flow

Client components consume [React Query hooks](../hooks/README.md). Each HTTP hook
calls a request function that owns the URL, method, parameters and response type.

| Location within a domain | Responsibility                        |
| ------------------------ | ------------------------------------- |
| `query/`                 | Read requests                         |
| `mutation/`              | Requests that change server state     |
| `types/`                 | Shared request and response contracts |

Use concrete imports and create only the directories the domain needs. Wallet
signing, chain RPC and transaction tracking use wagmi or viem.

## URL resolution

| Helper        | URL behavior                                                                                                               |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `httpRequest` | Sends the supplied URL and ky options. Use a full URL for a separate HTTP origin.                                          |
| `apiRequest`  | Supplies `/api` as the default prefix. A relative path such as `health` resolves to `/api/health` on the browser's origin. |

With the development settings, Web runs on port 2233 and [Hono](../../../api/README.md)
serves `GET /api/health` on port 2222. [next.config.ts](../../next.config.ts) defines
no rewrite between them. Same-origin access requires a proxy or rewrite. Direct
browser requests across origins require the API to allow the Web origin.

## Error mapping

The transport parses JSON, defaults to a 30-second timeout and disables retries.
A timeout raises `TimeoutError`. For HTTP failures, `HttpRequestError` carries the
status and the parsed response body in `json`.

`apiRequest` converts an HTTP failure to `ApiRequestError` only when the response
has string fields `name` and `message` and a `data` field. The
[Hono error body](../../../api/README.md#error-responses) uses `success` and `error`,
so it reaches callers as `HttpRequestError`. The nested error code is in the response
body. See [Web infrastructure](../lib/README.md) for global feedback.
