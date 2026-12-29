---
name: testing-conventions
description: Use when writing or reviewing colocated Vitest cases, transport mocks, API contract tests or shared test configuration.
---

# Vitest conventions

## Scope and placement

- Cover pure functions, config validation, stores, request functions, shared infrastructure,
  Hono modules and Next.js route handlers in Node. Leave UI, browser, snapshot and jsdom
  tests out unless the user explicitly changes that scope.
- For `<dir>/<name>.ts`, use `<dir>/test/<name>.test.ts`. For example, the health controller
  maps to `modules/health/test/health.controller.test.ts`. Avoid a separate root test tree.
- Import test utilities from `vite-plus/test` and the module under test via a concrete
  relative path. Use the existing Web `@/` alias for shared dependencies.
- Group related cases with `describe`. Assert public behavior, meaningful edge cases and
  failures with `expect`, `rejects` and `toThrow`.

## Mock boundaries

- Domain requests: mock the imported `apiRequest` or `httpRequest` and assert paths,
  methods and payloads. Keep the domain function under test real.
- Shared HTTP: keep ky real. Inject a mocked `fetch` returning standard `Response` objects.
  Cover the relevant status, error fields, cancellation and decoding behavior.
- Hono: call `honoApp.request(...)` in memory. Check status, JSON, validation details,
  request IDs and CORS headers where relevant. Avoid opening a listener.
- Wallet and stores: mock the SDK boundary. Exercise observable transitions and cleanup.
  Restore store state, mocks and globals between cases.

## Environment and configuration

- Root test scripts reuse `.env.development` and skip personal overrides. If a case needs
  specific values, use `vi.stubEnv` before importing modules that read config at load time.
  Reset cached modules when needed and restore stubbed variables afterward.
- Keep startup validation in each `vitest.setup.ts`. Avoid real network access and
  dependencies on local time, time zones or machine settings.
- Keep shared discovery and coverage defaults in `vitest.shared.ts`. Workspace
  `vite.config.ts` files own plugins and coverage paths.
