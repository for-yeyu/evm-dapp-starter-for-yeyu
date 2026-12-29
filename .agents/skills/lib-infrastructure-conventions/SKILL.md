---
name: lib-infrastructure-conventions
description: Use when modifying apps/web/src/shared/lib infrastructure modules, HTTP/error/runtime/wagmi wiring, utility helpers, response serialization, or shared ABI assets.
---

# Lib Infrastructure Conventions

## Scope

Applies to `apps/web/src/shared/lib/**`.

## Key Directories

- `abis/`: cross-domain contract ABI assets (domain-specific ABIs belong in `src/domains/<domain>/abis/`).
- `errors/`: `BaseError` hierarchy, `errorStore`, HTTP request errors, and EVM errors.
- `http/`: `apiRequest` / `httpRequest` (`ky.ts`), `withResponse` (`next.ts`), and shared `queryClient` (`react-query.ts`).
- `runtime/`: browser error listener initialization (`init-error-store.ts`).
- `utils/`: pure utility helpers (`formatter/*`) and `cn.ts`.
- `web3/`: shared `wagmiConfig` and `convertMaybeEvmError` (`wagmi.ts`).

## Hard Modification Policy

By default, feature work should only add shared helpers under `apps/web/src/shared/lib/utils/**` or shared ABIs under `apps/web/src/shared/lib/abis/**` (prefer domain-local `utils/` and `abis/` first when used by a single domain).

Do not modify `apps/web/src/shared/lib/utils/cn.ts`; treat it as shadcn support code.

For `errors/**`, `http/**`, `runtime/**`, and `web3/**`:

- Treat as foundational infrastructure.
- Change only for explicit cross-domain requirements.
- Never import from `apps/web/src/domains/**`.

## Usage Rules

1. HTTP API transport uses `@/shared/lib/http/ky`; chain RPC and signing use wagmi/viem, not ky.
2. Next.js route handlers under `src/app/api/**` use `withResponse` from `@/shared/lib/http/next`.
3. Shared errors extend `BaseError` from `@/shared/lib/errors/base`.
4. Stores use Zustand (`zustand/vanilla` or `zustand`) rather than React Context.
5. Import from concrete files; do not add `index.ts` barrel exports.

## Error Behavior

1. Feature code must not add local `try`/`catch` blocks to hide failures. The `fallback`
   rule applies only to RPC fallback transports in static chain configuration.
2. Expected business failures use the `BaseError` hierarchy (`needFix: false` only for client-safe names/messages, `publicData` for client-safe details).
3. `withResponse` emits the unified `{ success: false, error: { code, message, details? } }` envelope, redacting unexpected or `needFix: true` failures as `INTERNAL_SERVER_ERROR` (HTTP 500) and logging diagnostics server-side.
4. Retain `httpRequest` with its `@public` JSDoc tag and rule-specific React Doctor directive in `ky.ts`.
5. Both `QueryCache` and `MutationCache` forward failures to `errorStore`. Do not add duplicate hook-level toasts.

## Review Checklist

- `apps/web/src/shared/lib/**` contains zero imports from `apps/web/src/domains/**`.
- `apps/web/src/shared/lib/utils/cn.ts` is unchanged.
- Transport, error, and response contracts remain intact.
- Non-trivial logic changes include colocated tests in nested `test/` directories.
- No barrel exports were added.

## References

- `apps/web/src/shared/lib/README.md`
- `apps/web/src/domains/README.md`
