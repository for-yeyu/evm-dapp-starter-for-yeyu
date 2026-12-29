---
name: feature-chain-conventions
description: Use when implementing, planning, or reviewing feature work that spans apps/web/src/app, apps/web/src/widgets, apps/web/src/domains, apps/web/src/shared, or apps/api; use to decide which domain modules, shared layers, and convention skills apply.
---

# Feature Chain Conventions

## Purpose

Use this as the navigation skill before touching multiple modules or layers.

Canonical HTTP data flow (colocated inside a domain):

```text
apps/web/src/domains/<domain>/components/*
-> apps/web/src/domains/<domain>/hooks/* (useQuery / useMutation)
-> apps/web/src/domains/<domain>/api/* (apiRequest / httpRequest)
-> apps/api/src/server.ts (or external HTTP service)
-> apps/web/src/shared/lib/{http,errors} + apps/web/src/shared/config
```

Canonical chain/wallet flow (colocated inside a domain):

```text
apps/web/src/domains/<domain>/components/*
-> focused apps/web/src/domains/<domain>/hooks/* hook
-> wagmi/viem RPC or wallet action
-> apps/web/src/domains/<domain>/abis/* + apps/web/src/shared/{config,lib}
```

Do not route RPC/signing through ky or add `api/` wrappers around wagmi hooks.
RainbowKit presentation hooks may stay in wallet UI; business chain actions belong in focused domain hooks.

Canonical route mapping:

```text
apps/web/src/app/<route>/page.tsx
-> apps/web/src/domains/<domain>/components/<domain>-page.tsx
```

## Area Responsibilities

- `apps/web/src/app/**`: thin route entries and Next.js framework files.
- `apps/web/src/widgets/<widget>/**`: cross-domain layout and composite UI blocks (Header, Sidebar, Footer).
- `apps/web/src/domains/<domain>/**`: self-contained business domain (`components/`, `hooks/`, `api/`, `store/`, `types/`, `abis/`, `utils/`).
- `apps/web/src/shared/ui/**`: global handlers, SVGs, and shadcn primitives. Application
  provider composition belongs in `apps/web/src/widgets/**`.
- `apps/web/src/shared/config/**`: validated public runtime config entry points.
- `apps/web/src/shared/lib/**`: foundational HTTP, error, runtime, wagmi, and utility code.
- `apps/web/src/shared/styles/**`: global style entry, theme CSS, and font setup.
- `apps/api/src/**`: Hono app assembly, structured logging, HTTP error/validation infrastructure, and `modules/<feature>` controllers/services.

## Skill Routing

- Creating or extending a business domain: use `domain-conventions`.
- New page or route entry: use `app-router-conventions`, `domain-conventions`, and `ui-conventions`.
- HTTP data fetching or mutations inside a domain: use `hooks-conventions` and `api-conventions`.
- Chain RPC or wallet actions inside a domain: use `hooks-conventions`; use `configs-conventions` for chains/addresses and `lib-infrastructure-conventions` when shared web3 wiring is affected.
- Hono module, middleware, or infrastructure under `apps/api/src`: use `hono-api-conventions` and `testing-conventions`.
- Env/config changes: use `configs-conventions`.
- Shared utility, error, HTTP, runtime, or wagmi changes: use `lib-infrastructure-conventions`.
- Global CSS or fonts: use `styles-conventions`.
- Code shape, naming, className extraction, local types, props boundaries, hook shape, Zustand store decisions, dependency rules, and commit messages: use `project-workflow-conventions`.
- Function, store, and API tests: use `testing-conventions`.

## Workflow

1. Identify the target business domain (`apps/web/src/domains/<domain>`) or shared module.
2. Keep feature components, hooks, requests, types, and stores colocated inside that domain rather than scattering across top-level directories.
3. Promote code to `apps/web/src/shared` only when it is genuinely domain-agnostic and reused across multiple domains.
4. Import from concrete files instead of folder paths (no `index.ts` barrel exports).
5. Stop at the narrowest scope that satisfies the request.

## Review Checklist

- Feature code is colocated inside `apps/web/src/domains/<domain>/`.
- Route files in `apps/web/src/app` stay thin and delegate to domain page components.
- Client components call hooks in `hooks/` rather than calling `api/` or `ky` directly.
- Lower-level `src/shared/{config,lib,styles}` and `src/shared/ui/shadcn` do not import from `src/domains`.
- Components, hooks, and stores remain focused by responsibility.
