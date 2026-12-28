---
name: hooks-conventions
description: Use when building React Query hooks or wagmi/viem web3 hooks inside apps/web/src/domains/<domain>/hooks (or shared hooks under apps/web/src/shared/hooks), including queryKey design, enabled/refetch behavior, mutation invalidation, and hook responsibility boundaries.
---

# Hooks Conventions

## Scope

Applies to `apps/web/src/domains/*/hooks/**` and `apps/web/src/shared/hooks/**`.

## Structure Rules

1. Place domain hooks in `apps/web/src/domains/<domain>/hooks/` using `use-*.ts` kebab-case filenames.
2. Keep small domains flat inside `hooks/` (for example `use-profile-query.ts`, `use-update-profile.ts`, `use-claim-rewards.ts`). Split into `hooks/query/`, `hooks/mutation/`, or `hooks/web3/` only when a domain grows large enough to benefit.
3. Place domain-agnostic UI/utility hooks in `apps/web/src/shared/hooks/` only when reused across multiple domains.
4. Do not create empty hook directories or `index.ts` barrel exports.
5. Import hooks from concrete files, not folder paths.

## Hard Boundary Rule

Client components must access HTTP APIs and chain actions through hooks only.

Not allowed in components:

- Direct `fetch`, `ky`, `apiRequest`, or `httpRequest` calls.
- Calling Next.js route handlers directly from components.

## Web3 Hooks

- Put wallet/chain actions and contract reads/writes in focused domain hooks over wagmi/viem inside `apps/web/src/domains/<domain>/hooks/`.
- No `api/` counterpart is used for RPC/contract actions; `api/` is strictly for HTTP transport.
- Use wagmi/viem hooks with the shared `QueryClient`, not redundant custom `useQuery` wrappers around wagmi hooks.
- Keep simulation, write submission, and receipt tracking separate. A transaction hash is not confirmed success.
- Capture account and chain at submission time; scope cache invalidation and receipt tracking to that account and chain.

## Hook Shape Rules

1. Keep each hook focused on a single responsibility.
2. Do not return a large bag of unrelated functions and state from one hook.
3. Split broad hooks before they become page-level controllers.
4. Return only the state and actions the caller needs.
5. Use a domain Zustand store (`domains/<domain>/store/`) when distant components share client state.

## React Query Rules

1. Use array query keys starting with the domain name, followed by resource/action segments, and a plain serializable params object last when needed:
   ```ts
   queryKey: ['profile', 'detail']
   queryKey: ['profile', 'detail', { account, chainId }]
   ```
2. Do not include functions, class instances, `Date` objects, or unstable references in query keys.
3. Query hooks call request functions from the domain's `api/` folder.
4. Use `enabled` for dependency-gated or wallet-gated queries.
5. HTTP mutations invalidate or update affected query keys on success; chain writes refresh reads only after a confirmed transaction receipt.
6. `QueryCache` and `MutationCache` report failures globally to `errorStore`. Do not add duplicate error toasts or local `try`/`catch`; when a form displays inline feedback for a `BaseError`, set `error.handled = true` synchronously in `onError`.

## Review Checklist

- Hooks live inside the owning domain's `hooks/` directory with concrete `use-*.ts` filenames.
- Query and mutation hooks wrap concrete functions from the domain's `api/` directory.
- Query keys are domain-prefixed, stable, and serializable.
- Mutations and confirmed chain receipts invalidate affected caches accurately.
- No barrel exports or broad catch-all controller hooks were added.

## References

- `apps/web/src/domains/README.md`
- `apps/web/src/shared/lib/README.md`
