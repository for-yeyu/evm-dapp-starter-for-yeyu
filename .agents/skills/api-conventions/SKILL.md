---
name: api-conventions
description: Use when creating or updating HTTP request functions and contracts under apps/web/src/domains/<domain>/api, choosing between apiRequest and httpRequest, and maintaining client transport boundaries.
---

# API Conventions

## Scope

Applies to HTTP request functions under `apps/web/src/domains/<domain>/api/**`.
Chain RPC, signing, and transaction receipt tracking use focused wagmi/viem hooks in `apps/web/src/domains/<domain>/hooks/` — never route them through ky or `api/`.

## Domain API Structure

Inside a domain that makes HTTP requests:

```text
apps/web/src/domains/<domain>/
  api/
    get-profile.ts
    update-profile.ts
    test/
      get-profile.test.ts
      update-profile.test.ts
  types/              # shared request/response contracts when reused across files
```

Rules:

1. Create `api/` only when a domain actually performs HTTP requests.
2. Keep files flat in `api/` for small domains; optionally group into `api/query/` and `api/mutation/` when a domain has many endpoints.
3. Put shared request/response types in named files under `domains/<domain>/types/` (keep single-file local types inline or exported from the request file when appropriate).
4. Do not create empty folders or `index.ts` barrel exports.
5. Import request functions and contracts from concrete files.

## Hard Request Rules

All HTTP request functions must use wrapped ky helpers from `@/shared/lib/http/ky`:

1. Use `apiRequest` for `/api/**` endpoints.
2. Use `httpRequest` for external non-`/api/**` endpoints.
3. Do not use direct `fetch`, raw `ky`, or ad-hoc transport wrappers.
4. Do not add local `try`/`catch` error masking; let `apiRequest` and `httpRequest` map transport errors to `TimeoutError`, `HttpRequestError`, and `ApiRequestError`.

## Client Boundary Rule

Client components must not call `api/` functions directly.

Required chain within a domain:

`domains/<domain>/components/* -> domains/<domain>/hooks/* -> domains/<domain>/api/* -> apiRequest/httpRequest`

## Workflow

1. Add the typed request function in `apps/web/src/domains/<domain>/api/<action>.ts`.
2. Add or update shared contracts in `apps/web/src/domains/<domain>/types/` if reused across modules.
3. Add Vitest unit tests in `apps/web/src/domains/<domain>/api/test/<action>.test.ts` mocking `@/shared/lib/http/ky`.
4. Wrap the request function with a React Query hook in `apps/web/src/domains/<domain>/hooks/`.

## Review Checklist

- Request function lives inside the owning domain's `api/` folder.
- `apiRequest` is used for `/api/**` paths; `httpRequest` is used for external origins.
- No direct `fetch` or raw `ky` usage was introduced.
- No `index.ts` barrel exports or empty folders were added.
- Components consume the request function exclusively through domain hooks.

## References

- `apps/web/src/domains/README.md`
- `apps/web/src/shared/lib/README.md`
