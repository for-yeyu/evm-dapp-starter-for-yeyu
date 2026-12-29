# Agent Instructions

## Project commands

For this repository, the following permissions override the user's global command and
dependency restrictions. Run development servers, builds, lint, type checks and tests as
needed. Use pnpm to install, update or remove dependencies and keep the lockfile in sync.
See the [README](README.md#quick-start) for workspace commands.

## Code style

- Use lower camelCase for constants, PascalCase for components, `use*` for hooks and kebab-case
  for filenames unless a framework requires another name.
- Use `type` instead of `interface` and type-only imports for types. Inline local types,
  including one-off props. Name and export types only when shared.
- Import concrete modules. Do not add barrel exports, empty directories or placeholder files.
- Keep `className` inline. Extract an `xxxClassName` variable only when a class list or
  meaningful pattern is reused in at least three places.
- Prefer focused components and hooks. Avoid prop drilling and hooks that return unrelated state
  and actions. Use Zustand for shared app state. Reserve providers for libraries and frameworks.
- Let global handlers report failures. Do not add local `try`/`catch` in feature code or mask
  failures with substitute success values. Restrict RPC fallback configuration to
  `apps/web/src/shared/config/chains.ts` and `apps/web/src/shared/lib/web3/wagmi.ts`.

## Workspace boundaries

- `@repo/web` (`apps/web`) and `@repo/api` (`apps/api`) are independent applications.
  Communicate over HTTP. Keep Web usable without the Hono workspace.
- `@repo/config` (`packages/config`) owns typed environment entries. Only
  `packages/config/src/env.ts` reads `process.env`. Load root `.env*` files via dotenvx.
  Do not create workspace environment files or symlinks. Access typed settings through
  `@/shared/config/*` in Web and `apps/api/src/config/app.ts` in Hono.
- Keep `apps/web/src` limited to `app`, `widgets`, `domains` and `shared`. Imports flow
  `app -> widgets -> domains -> shared`. Layers can skip intermediate layers, never import
  upward, and must avoid cycles.
- Keep routes thin and cross-domain layout in widgets. Colocate feature code under
  `domains/<domain>/{components,hooks,api,store,types,abis,utils}` as needed.
  Promote reusable, domain-independent code to `shared/{ui,config,lib,styles}`.
- Client components use domain hooks. HTTP flows through domain request functions.
  Wallet and RPC actions go through wagmi/viem hooks. RainbowKit presentation hooks may stay in UI.
- Use `apps/api/src/modules/<feature>` for Hono features. Local Next.js API handlers
  under `apps/web/src/app/api` use `withResponse` from `@/shared/lib/http/next`.

## Skill routing

Read only the [project skills](.agents/skills) relevant to the work. For a change spanning
multiple areas, combine the matching rows. All paths below are relative to the repository root.

| Task                                                            | Skill                                                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Pages, routing, domain layout, widgets, UI and styles           | [web-ui-conventions](.agents/skills/web-ui-conventions/SKILL.md)                         |
| Domain HTTP requests, queries, wallets, transactions and stores | [web-data-conventions](.agents/skills/web-data-conventions/SKILL.md)                     |
| Hono modules, middleware, logging and server lifecycle          | [hono-api-conventions](.agents/skills/hono-api-conventions/SKILL.md)                     |
| Environment, workspace configuration, chains and RPC URLs       | [configs-conventions](.agents/skills/configs-conventions/SKILL.md)                       |
| Shared HTTP, error handling, runtime, Web3 wiring and utilities | [lib-infrastructure-conventions](.agents/skills/lib-infrastructure-conventions/SKILL.md) |
| Writing or reviewing Vitest cases, fixtures and mocks           | [testing-conventions](.agents/skills/testing-conventions/SKILL.md)                       |

Add or update colocated Vitest cases for changed functions, stores, validators, transports
and API endpoints. Keep full suites out of pre-commit.

## Commit messages

When asked for a commit message, inspect `git status` and `commitlint.config.cjs`. Return only
one `git commit -m "..."` command based on the changed files. Use lowercase English, an allowed
semantic type and a header of at most 108 characters. When `useEmoji` is true and `emojiAlign`
is `left`, prefix the type with its configured emoji. Do not commit without an explicit request.

## Next.js

Before writing code, read the relevant guide bundled with the installed version under
`apps/web/node_modules/next/dist/docs/`. Follow its deprecation notices and account for
version-specific changes. Respect the user's upgrade decisions when handling Next.js CLI
upgrade reminders.
