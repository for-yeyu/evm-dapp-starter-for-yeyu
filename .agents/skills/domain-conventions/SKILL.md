---
name: domain-conventions
description: Use when creating, structuring, or refactoring business domains under apps/web/src/domains, deciding what belongs inside a domain versus apps/web/src/shared, or organizing cross-domain interactions.
---

# Domain Conventions

## Scope

Applies to `apps/web/src/domains/**` and its boundary with `apps/web/src/shared/**` and `apps/web/src/app/**`.

## Domain Directory Layout

Each business domain lives under `apps/web/src/domains/<domain>/` using lowercase kebab-case domain names (for example `home`, `wallet`, `swap`, `portfolio`):

```text
apps/web/src/domains/<domain>/
  components/   # Page entry (<domain>-page.tsx) and focused kebab-case child components
  hooks/        # React Query hooks (useQuery/useMutation) and focused wagmi/viem hooks
  api/          # HTTP request functions using apiRequest or httpRequest (+ test/)
  store/        # Domain Zustand store and watchers when shared domain state is needed (+ test/)
  types/        # Shared domain types and API contracts
  abis/         # Domain-specific contract ABIs
  utils/        # Pure domain helper functions (+ test/)
```

Rules:

1. Create only the subfolders that contain real files; never create empty placeholder folders.
2. Do not create `index.ts` or `index.tsx` barrel exports. Import concrete files directly (for example `@/domains/home/components/home-page`).
3. Keep domain folders aligned with business capabilities rather than strictly mirroring URL segments. Cross-page capabilities without their own route (such as `wallet`) are first-class domains.
4. For large domains with many endpoints, `api/` and `hooks/` may optionally subdivide into `query/`, `mutation/`, and `web3/`; for small domains, keep files flat inside `api/` and `hooks/`.

## Responsibility Boundaries Inside A Domain

Even though files are colocated inside one domain folder, preserve clean internal separation:

1. `components/` renders UI and handles user events; components never call `ky`, `fetch`, `apiRequest`, or `httpRequest` directly.
2. `hooks/` bridges components to `api/` (via `useQuery` / `useMutation`) or to wagmi/viem chain actions.
3. `api/` defines pure typed HTTP request functions over `@/shared/lib/http/ky`.
4. `store/` holds Zustand stores when multiple distant components share client state.

## Domain vs Shared Rules

1. Keep code inside `src/domains/<domain>` by default when only one domain uses it.
2. Move primitives to `src/shared` only when they are domain-agnostic (for example formatters, HTTP transport, shadcn primitives, global theme/config).
3. `src/shared/{config,lib,styles}` and `src/shared/ui/shadcn` must never import from `src/domains/**`.
4. Avoid circular dependencies between domains. Foundational domains (such as `domains/wallet`) may expose concrete store/component modules consumed by feature domains, layout widgets (`src/widgets/*`), or global providers (`src/shared/ui/providers`), but feature domains should not form two-way imports.

## Review Checklist

- Domain name and all internal filenames use lowercase kebab-case.
- Only needed subfolders exist (no empty folders).
- No barrel `index.ts` files were introduced.
- Internal flow follows `components -> hooks -> api` (or `components -> hooks -> wagmi/viem`).
- Pure functions, stores, and API functions have colocated Vitest tests in nested `test/` directories when applicable.
- `src/shared/{config,lib,styles}` remains free of imports from `src/domains`.

## References

- `apps/web/src/domains/README.md`
- `apps/web/src/shared/README.md`
