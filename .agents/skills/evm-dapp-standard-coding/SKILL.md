---
name: evm-dapp-standard-coding
description: Use for any coding task in this repository to enforce domain-colocated architecture across apps/web/src/app, apps/web/src/widgets, apps/web/src/domains, and apps/web/src/shared.
---

# EVM DApp Standard Coding

## When To Use This Skill

Use this skill for any implementation, refactor, or review task in this repository.

## Architecture Contract

1. `apps/web/src` contains four top-level directories only: `app`, `widgets`, `domains`, and `shared`.
2. `apps/web/src/app` is a thin Next.js route-entry layer only.
3. `apps/web/src/widgets/<widget>` holds cross-domain layout and composite blocks (Header, Sidebar, Footer).
4. `apps/web/src/domains/<domain>` colocates each business domain's `components/`, `hooks/`, `api/`, `store/`, `types/`, `abis/`, and `utils/`.
5. `apps/web/src/domains/<domain>/api` owns domain HTTP request functions using wrapped ky helpers (`apiRequest` / `httpRequest`).
6. `apps/web/src/domains/<domain>/hooks` wraps HTTP request functions with React Query and wraps chain/wallet actions with wagmi/viem.
7. Client components must not request HTTP APIs directly; they consume hooks from `hooks/`.
8. `apps/web/src/shared/config` exposes validated public runtime config from `packages/config`.
9. `apps/web/src/shared/lib` owns foundational HTTP, error, runtime, wagmi, and utility modules.
10. `apps/web/src/shared/ui` owns global handlers and shadcn/SVG primitives. Application
    provider composition belongs under `apps/web/src/widgets`.
11. `apps/web/src/shared/styles` owns global style entry, theme variables, and font wiring.

12. The `fallback` rule applies only to RPC fallback transports in static chain
    configuration. Keep those transports in the chain configuration and Web3 transport
    modules.

## Skill Routing

- `apps/web/src/domains/**` -> `domain-conventions` (+ `ui-conventions`, `hooks-conventions`, `api-conventions` as needed)
- `apps/web/src/widgets/**` -> `ui-conventions`
- `apps/web/src/app/**` -> `app-router-conventions`
- `apps/web/src/shared/ui/**` -> `ui-conventions`
- `apps/web/src/shared/config/**` & `packages/config/**` -> `configs-conventions`
- `apps/web/src/shared/lib/**` -> `lib-infrastructure-conventions`
- `apps/web/src/shared/styles/**` -> `styles-conventions`

## Standard Workflow

1. Identify affected domain(s) and shared layer(s).
2. Load matching skills and apply hard rules.
3. Keep naming and concrete file imports consistent with conventions (no barrel `index.ts`).
4. Follow `AGENTS.md` Command Restrictions; run permitted tests relevant to the change.
5. Verify unidirectional dependency boundaries (`app` -> `widgets` -> `domains` -> `shared`).

## Global TypeScript And Lint Rules

1. Use `type` for type definitions; do not introduce `interface`.
2. If a type is not exported/reused, keep it inline instead of creating a named type alias.
3. Follow the repository's oxc/vite-plus style. Agent execution permissions come from `AGENTS.md`.

## Definition Of Done

- Domain colocation and `app -> widgets -> domains -> shared` boundaries are preserved.
- Import paths point to concrete files with no barrel exports.
- No direct client-side network requests are introduced in components.
- Edits to foundational modules under `apps/web/src/shared/lib/{errors,http,runtime,web3}` are explicitly justified.

## References

- `README.md`
- `apps/web/src/app/README.md`
- `apps/web/src/widgets/README.md`
- `apps/web/src/domains/README.md`
- `apps/web/src/shared/README.md`
- `apps/web/src/shared/ui/README.md`
- `apps/web/src/shared/config/README.md`
- `apps/web/src/shared/lib/README.md`
- `apps/web/src/shared/styles/README.md`
