---
name: lib-infrastructure-conventions
description: Use when modifying shared Web transports, error handling, runtime listeners, wagmi initialization, utilities or cross-domain ABIs.
---

# Shared Web infrastructure

Paths below start at `apps/web/src/shared/lib`. Change `http/`, `errors/`, `runtime/` or
`web3/` only for explicit shared requirements. Add general helpers in `utils/` and shared
ABIs in `abis/` when multiple domains need them. Leave shadcn support code in `utils/cn.ts` intact.

## HTTP contracts

- Keep `http/ky.ts` responsible for URL resolution, decoding and transport errors.
  Retain the `@public` tag and specific React Doctor directive on `httpRequest`.
- The API prefix defaults to `/api`. Honor an existing terminal `/api` in the configured
  base URL. An explicit ky `baseUrl` selects the API origin for that request.
- HEAD, 204 and 205 responses return `undefined` without decoding. Preserve parse
  failures for malformed JSON. Keep cancellation reasons intact and distinguish timeouts.
- Preserve HTTP status, ky error data and the `x-request-id` value on request errors.
  Map structured API failures to `ApiRequestError` with the original cause.
- Next.js `http/next.ts` and Hono share the error shape
  `{ success: false, error: { code, message, details? } }`.
  Extend `BaseError` for shared Web errors. Use `needFix: false` only for safe public
  names and messages. Expose only `publicData` as details. Keep `data` and `cause`
  for diagnostics. Redact unexpected failures as HTTP 500 `INTERNAL_SERVER_ERROR`.

## Runtime and Web3

- `http/react-query.ts` configures the shared query client. Preserve bigint-aware query
  keys and global error forwarding from both caches. Ignore `AbortError` in the caches.
- `runtime/init-error-store.ts` registers browser listeners only on the client.
  Keep registration and cleanup safe for multiple mounts.
- `errors/error-store.ts` uses `errors/normalize-evm-error.ts` to recognize nested
  user rejections and retain causes. Keep the error path independent of wallet startup.
- `web3/wagmi.ts` owns the SSR-enabled config, browser-only RainbowKit connectors
  and chain transport factory. Use HTTP for a single RPC URL and viem fallback for
  multiple configured URLs.
