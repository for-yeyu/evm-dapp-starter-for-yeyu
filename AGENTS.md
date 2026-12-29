# Agent Instructions

## Command Restrictions

- Do not run `dev`, `build`, or `lint` commands.
- Do not run type checks, including `typecheck`, `ts:check`, or direct `tsc` invocations.
- Do not bypass these restrictions through equivalent commands or hooks.
- Do not run `npm` commands.
- Do not run package-manager commands that download dependencies.
- When a dependency is needed, provide the exact `pnpm add` or `pnpm add -D` command for the user to run.
- When removing a dependency, update `package.json` only. Do not edit lockfile dependency removals; the user will run `pnpm i`.

These restrictions apply to agent execution. Maintainer scripts and CI workflows may use their
documented commands. Skills must defer to this section rather than prescribe restricted checks.

## Code Style

- Do not add local `try`/`catch` blocks in feature code. The `fallback` rule applies only
  to RPC fallback transport configuration. Keep RPC fallback transports in the static
  chain modules `apps/web/src/shared/config/chains.ts` and
  `apps/web/src/shared/lib/web3/wagmi.ts`.
- Use lower camelCase for constants, including module-level constants.
- Do not use `UPPER_SNAKE_CASE` constant names.
- Keep local-only types inline. Do not create named props/types unless they are shared or exported.
- Write `className` inline by default.
- Extract an `xxxClassName` variable only when the exact class list or meaningful shared class pattern is reused in at least 3 places.
- Do not pass unnecessary props through components. Prefer colocated composition, focused child components, hooks, or stores over prop drilling.
- Do not put an entire page implementation in one `<domain>-page.tsx` file; keep the page component as a composition entry and split meaningful sections into small kebab-case child components inside `src/domains/<domain>/components/`.
- Do not write catch-all hooks that return large bags of functions and state. Split them into smaller hooks by responsibility.
- When app state needs a store, use Zustand. Do not introduce React Context for app stores; reserve providers for third-party/framework providers.

## Project Boundaries

- Organize `apps/web/src` into four top-level directories: `src/app`, `src/widgets`, `src/domains`, and `src/shared`.
- Keep `src/app` thin and route-focused; delegate page UI to `src/domains/<domain>/components/<domain>-page.tsx` and cross-domain layout blocks (Header, Sidebar, Footer) to `src/widgets/<widget>/<widget>.tsx`.
- Colocate each business domain's `components/`, `hooks/`, `api/`, `store/`, `types/`, `abis/`, and `utils/` inside `src/domains/<domain>/` (create only the directories that have real files).
- Client components must call HTTP APIs through hooks in `src/domains/<domain>/hooks/`, which call request functions in `src/domains/<domain>/api/`.
- API request functions use `apiRequest` for `/api/**` endpoints and `httpRequest` for external endpoints from `@/shared/lib/http/ky`.
- Chain RPC and wallet actions use focused hooks in `src/domains/<domain>/hooks/` over wagmi/viem, not ky or `api/`.
- RainbowKit presentation hooks may be consumed by wallet UI. Keep signing and chain actions in web3 hooks.
- Put cross-domain infrastructure and reusable primitives in `src/shared/{ui,config,lib,styles}`.
- Keep dependencies unidirectional (`src/app` -> `src/widgets` -> `src/domains` -> `src/shared`); lower-level `src/shared/{config,lib,styles}` and `src/shared/ui/shadcn` must never import from `src/domains` or `src/widgets`.
- Read `process.env` only in `packages/config/src/env.ts`; all applications and modules must import typed configuration (`@/shared/config/*` in `apps/web`, `@/config/app.ts` or `src/config/app.ts` in `apps/api`) rather than accessing `process.env` directly.
- Load `.env*` files from the repository root via `dotenvx`; do not create workspace-level `.env*` files or symlinks under `apps/*`.
- Route handlers under `src/app/api/**` use `withResponse` from `@/shared/lib/http/next`.
- Import from concrete files. Do not add barrel exports.

## Testing

- Use Vitest for function and API tests.
- Place each test in a `test/` directory inside the directory that contains the source file.
- Keep the test filename aligned with the source filename and append `.test.ts`.
- Example: `src/shared/config/app.ts` maps to `src/shared/config/test/app.test.ts`, and `src/domains/profile/api/get-profile.ts` maps to `src/domains/profile/api/test/get-profile.test.ts`.
- Do not create a root-level `test/` directory for source tests.
- Test pure functions, config validators, API request functions, HTTP/error infrastructure, and API route handlers.
- Do not add UI page, component, browser, or `jsdom` tests unless the task explicitly changes this scope.
- Import the concrete source module under test; do not introduce test-only barrel exports.
- Mock external transport and infrastructure boundaries, not the behavior being tested.
- Prefer behavior and public contract assertions over implementation-detail assertions.
- Run `pnpm test` for a one-time run, `pnpm test:watch` for watch mode, and `pnpm test:coverage` for coverage.
- Do not add full test execution to pre-commit until the test suite is large enough to justify the cost; CI is the final test gate.

## Agent Skills

Project-specific agent guidance lives in `.agents/skills`.

Start with `.agents/skills/feature-chain-conventions/SKILL.md` when work crosses multiple layers, then load the domain or layer skill that matches the task:

- `domain-conventions`
- `hono-api-conventions`
- `app-router-conventions`
- `ui-conventions`
- `hooks-conventions`
- `api-conventions`
- `configs-conventions`
- `lib-infrastructure-conventions`
- `styles-conventions`
- `project-workflow-conventions`
- `testing-conventions`

## Commit Messages

When the user asks for a commit message, inspect `git status` and `commitlint.config.cjs`, then return one semantic commit command only.

Use an allowed commit type from `commitlint.config.cjs`: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`, `wip`, `workflow`, `types`, or `release`.

Use a lowercase semantic commit message based on the changed files. If `commitlint.config.cjs` has `useEmoji: true` and `emojiAlign: 'left'`, put the emoji before the type, for example `🎨 style: update formatting`.

Keep the header at or below 108 characters.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
