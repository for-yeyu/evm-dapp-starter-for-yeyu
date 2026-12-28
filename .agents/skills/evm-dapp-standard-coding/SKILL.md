---
name: evm-dapp-standard-coding
description: Use for any coding task in this repository to enforce layered architecture across apps/web/src/app, apps/web/src/ui, apps/web/src/api, apps/web/src/hooks, apps/web/src/configs, apps/web/src/lib, and apps/web/src/styles.
---

# EVM DApp Standard Coding

## When To Use This Skill

Use this skill for any implementation, refactor, or review task in this repository.

## Architecture Contract

1. `apps/web/src/app` is route-entry only.
2. `apps/web/src/ui` implements pages and reusable UI.
3. `apps/web/src/api` owns HTTP request functions; use wrapped ky for HTTP only.
4. `apps/web/src/hooks/api` wraps HTTP functions; `apps/web/src/hooks/web3` wraps wagmi/viem chain and wallet actions.
5. Client components must not request APIs directly.
6. `apps/web/src/configs` owns domain runtime config and build-time env validation boundaries.
7. `apps/web/src/lib` is infrastructure and should remain stable.
8. `apps/web/src/styles` owns global style entry and CSS import wiring.

## Skill Routing

- `apps/web/src/app/**` -> `app-router-conventions`
- `apps/web/src/ui/**` -> `ui-conventions`
- `apps/web/src/api/**` -> `api-conventions`
- `apps/web/src/hooks/**` -> `hooks-conventions`
- `apps/web/src/configs/**` -> `configs-conventions`
- `apps/web/src/lib/**` -> `lib-infrastructure-conventions`
- `apps/web/src/styles/**` -> `styles-conventions`

## Standard Workflow

1. Identify changed layer(s).
2. Load matching layer skills and apply hard rules.
3. Keep naming/export patterns consistent with conventions.
4. Follow `AGENTS.md` Command Restrictions; run permitted tests relevant to the change.
5. Verify no layer boundary violations are introduced.

## Global TypeScript And Lint Rules

1. Use `type` for type definitions; do not introduce `interface`.
2. If a type is not exported/reused, keep it inline instead of creating a named type alias.
3. Follow the repository's Biome style. Agent execution permissions come from `AGENTS.md`.

## Definition Of Done

- Layer boundaries are preserved.
- Import paths and file layout follow conventions.
- No direct client-side network requests are introduced.
- Infra edits outside `apps/web/src/lib/utils` or `apps/web/src/lib/abis` are explicitly justified.

## References

- `README.md`
- `apps/web/src/app/README.md`
- `apps/web/src/ui/README.md`
- `apps/web/src/api/README.md`
- `apps/web/src/hooks/README.md`
- `apps/web/src/configs/README.md`
- `apps/web/src/lib/README.md`
- `apps/web/src/styles/README.md`
