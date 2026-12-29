---
name: ui-conventions
description: Use when implementing or refactoring UI components in apps/web/src/domains/*/components, apps/web/src/widgets, or apps/web/src/shared/ui, including page composition, layout widgets, providers, SVGs, shadcn primitives, and props boundaries.
---

# UI Conventions

## Scope

Applies to `apps/web/src/domains/*/components/**`, `apps/web/src/widgets/**`, and `apps/web/src/shared/ui/**`.

## Structure Rules

1. Domain page entry components live at `apps/web/src/domains/<domain>/components/<domain>-page.tsx` (for example `home-page.tsx`).
2. Split meaningful page sections, stateful blocks, or repeated UI patterns into focused kebab-case child files in the same domain `components/` folder (for example `swap-form.tsx`, `token-selector.tsx`).
3. Do not put an entire complex page implementation in one `<domain>-page.tsx` file; keep it as a composition entry.
4. Cross-domain layout and composite blocks (`Header`, `Sidebar`, `Footer`) live in `apps/web/src/widgets/<widget>/<widget>.tsx` (with optional kebab-case child pieces beside them).
5. Global handlers and provider primitives live in `apps/web/src/shared/ui/providers/`; the
   application provider composition belongs in `apps/web/src/widgets/` so it can compose
   domain capabilities without making `shared` depend on `domains`.
6. Domain modals stay inside `apps/web/src/domains/<domain>/components/`; cross-domain SVG components live in `apps/web/src/shared/ui/svgs/` when needed.
7. Do not create `index.ts` or `index.tsx` barrel exports; always use concrete kebab-case filenames.

## Component Authoring Rules

Default component declaration style:

```tsx
export const Loader: FC<ComponentProps<'div'>> = () => {}
```

Hard constraints:

- Except `apps/web/src/shared/ui/svgs/**` and reusable layout/avatar primitives that require external positioning, domain components should not consume `props`/`className` by default.
- Keep empty parameter signatures unless props carry necessary data or behavior.
- Do not pass props through multiple layers when intermediate components do not need them.
- Prefer focused child components, colocated domain hooks, or a domain Zustand store over broad prop drilling.
- Treat `apps/web/src/shared/ui/shadcn/**` as generated primitives; do not manually modify files in this directory.
- Do not modify `apps/web/src/shared/lib/utils/cn.ts`; it supports shadcn primitives.
- Follow `project-workflow-conventions` for inline local props types and `className` extraction thresholds.

## Workflow

1. Implement domain pages under `apps/web/src/domains/<domain>/components/<domain>-page.tsx`.
2. Wire route entries in `apps/web/src/app/<route>/page.tsx`.
3. Split page sections into kebab-case files inside `apps/web/src/domains/<domain>/components/`.
4. Place cross-domain layout blocks under `apps/web/src/widgets/<widget>/` and pure UI primitives under `apps/web/src/shared/ui/`.

## Review Checklist

- Component filenames use concrete kebab-case names (no barrel `index.ts`).
- `<domain>-page.tsx` acts as a clean composition entry rather than a monolith.
- Cross-domain layout blocks live in `src/widgets` rather than `src/shared/ui`.
- Local props types remain inline unless shared/exported.
- Props are passed only where they carry necessary data or behavior.
- `apps/web/src/shared/ui/shadcn/**` and `apps/web/src/shared/lib/utils/cn.ts` are not manually modified.

## References

- `apps/web/src/widgets/README.md`
- `apps/web/src/domains/README.md`
- `apps/web/src/shared/ui/README.md`
