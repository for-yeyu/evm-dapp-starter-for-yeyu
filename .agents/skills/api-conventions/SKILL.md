---
name: api-conventions
description: Use when creating or updating apps/web/src/api request functions, contracts, direct module imports, query/mutation separation, and HTTP transport choices; combine with app-router-conventions for local apps/web/src/app/api endpoints.
---

# API Conventions

## Scope

Applies to HTTP requests in `apps/web/src/api/**`. Chain RPC, signing, and transaction receipt tracking use
focused `apps/web/src/hooks/web3` hooks over wagmi/viem. Do not force these
operations through ky or create HTTP API modules solely to wrap wagmi hooks.

## Domain Structure

Each domain follows:

```text
apps/web/src/api/<domain>/
  types/
  query/      # optional
  mutation/   # optional
```

Rules:

1. `types/` is required, with named files such as `get-profile-result.ts`.
2. Create `query/` only when read/fetch functions exist.
3. Create `mutation/` only when write/side-effect functions exist.
4. Do not create empty folders just to satisfy a template.
5. Do not create or update `index.ts` barrel exports.
6. Import API functions and contracts from concrete files, not folder paths.

## Hard Request Rules

All HTTP request functions must use wrapped ky helpers from `@/lib/http/ky`:

1. Use `apiRequest` for endpoints under `apps/web/src/app/api/**`.
2. Use `httpRequest` for non-`apps/web/src/app/api/**` endpoints.
3. Do not use direct `fetch`, raw `ky`, or ad-hoc transport logic.

## Client Boundary Rule

Client components must not call API endpoints directly.

Required chain:

`Client Component -> apps/web/src/hooks -> apps/web/src/api -> apiRequest/httpRequest`

## Workflow

1. Add function under `query/` or `mutation/` by behavior.
2. Add/update shared contracts under named files in `types/`.
3. Update consumers to import from the concrete function/type file.
4. Ensure transport helper choice is correct (`apiRequest` vs `httpRequest`).
5. If the target is a new local Next route handler, apply `app-router-conventions` too.

## Review Checklist

- Function is in correct `query` or `mutation` folder.
- Shared contracts exist in named files under `types`.
- No empty `query/` or `mutation/` folders were added.
- No `index.ts` barrel exports or folder-level API imports were added.
- `apiRequest` is used for Next route handlers; `httpRequest` for others.
- No direct client-side API requests are introduced.

## References

- `apps/web/src/api/README.md`
- `apps/web/src/hooks/README.md`
- `apps/web/src/lib/README.md`
