---
name: testing-conventions
description: Use when creating, updating, or reviewing Vitest tests for pure functions, domain API request functions, domain stores, Next.js route handlers, Hono routes, configs, and shared infrastructure modules.
---

# Testing Conventions

## Scope

Use Vitest for function, store, config, and API behavior only.

Included:

- Pure functions and formatters (`apps/web/src/shared/lib/utils/**` and `apps/web/src/domains/*/utils/**`).
- Config modules and environment validators (`apps/web/src/shared/config/**` and `packages/config/**`).
- Domain HTTP request functions (`apps/web/src/domains/*/api/**`).
- Domain Zustand stores and watchers (`apps/web/src/domains/*/store/**`).
- Shared HTTP wrappers, error classes, runtime initializers, and wagmi helpers (`apps/web/src/shared/lib/**`).
- Hono API modules and HTTP/logger infrastructure (`apps/api/src/modules/**`, `apps/api/src/lib/**`, `apps/api/src/config/**`) and local Next.js route handlers (`apps/web/src/app/api/**`).

Excluded by default:

- UI pages and React components.
- Browser behavior and end-to-end tests.
- `jsdom`, Testing Library, and visual tests.
- Snapshot tests for page output.

## Test Placement

Place each test in a `test/` directory nested directly inside the directory that contains the source module:

```text
apps/web/src/shared/config/
  app.ts
  test/
    app.test.ts
```

```text
apps/web/src/domains/profile/api/
  get-profile.ts
  test/
    get-profile.test.ts
```

Rules:

1. Match the source basename and append `.test.ts`.
2. Keep one test file focused on the matching source module.
3. Do not create a root-level `test/` directory for source tests.
4. Do not create test barrel exports or test-only module aliases.
5. Keep test directories next to the code they verify, not in a separate mirrored tree.

## Imports And Mocks

1. Import the concrete source module under test using a relative path such as `../get-profile` or `../formatters`.
2. Use `@/` aliases when importing cross-domain or `@/shared/*` dependencies.
3. Mock external dependencies at the narrowest transport or SDK boundary.
4. Domain API request tests mock `apiRequest` or `httpRequest` from `@/shared/lib/http/ky`, not the request function under test.
5. Shared HTTP wrapper tests keep real `ky` and mock its `fetch` option with standard `Response` objects.
6. Assert returned values, thrown errors, request parameters, and state transitions.

## Test Style

1. Group related cases with `describe` and name cases by observable behavior.
2. Prefer direct `expect` assertions over implementation-detail assertions.
3. Cover normal behavior and meaningful boundary/error cases.
4. Keep tests deterministic; do not depend on real network requests, wall-clock time, or machine state.
5. Do not add local `try`/`catch` blocks when Vitest `rejects` / `toThrow` assertions express the failure.

## Workflow

1. Add the nested `test/` directory beside the source module and create `<name>.test.ts`.
2. Run `pnpm test` (or `pnpm web:test` / `pnpm test:coverage` as permitted by `AGENTS.md`).
3. Report test results and disclose any checks not run under `AGENTS.md` Command Restrictions.

Follow `AGENTS.md` Command Restrictions. This workflow does not authorize restricted checks.

## Review Checklist

- Test lives under the source module's nested `test/` directory with matching `<name>.test.ts` filename.
- Test verifies public function, store, config, or API behavior.
- External transport/SDK is mocked at the narrowest boundary.
- No UI or browser test dependencies were added.
- Permitted tests pass.
