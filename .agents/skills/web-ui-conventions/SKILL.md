---
name: web-ui-conventions
description: Use when creating or reviewing Web routes, domain pages, widgets, presentation components, global styles or fonts.
---

# Web UI

Paths below start at `apps/web/src`.

## Routes and domain pages

- Map `app/<route>/page.tsx` to a named component in
  `domains/<domain>/components/<domain>-page.tsx`. Use `Page` and `Layout` for the
  default page and layout functions. Preserve framework-specific exports such as metadata.
- Keep feature fetching, business hooks and page-specific styles out of route entries.
  Put framework boundaries and route metadata in `app`.
- Use the domain page to compose sections. Extract meaningful sections, stateful forms,
  modals and repeated blocks into small sibling files such as `swap-form.tsx`.
- Keep feature-specific UI with its domain. A shared capability such as wallet can expose a
  concrete component or hook to another domain when the dependency stays one-way.

## Widgets and providers

- Put a cross-domain layout block in `widgets/<widget>/<widget>.tsx`. Keep local pieces
  beside that entry. The header composes wallet controls from the wallet domain.
- Mount `widgets/app-providers/app-providers.tsx` in the root layout. Compose React Query,
  wagmi, RainbowKit and global handlers there so shared primitives stay independent.
- Keep reusable handlers in `shared/ui/providers/` and reusable SVGs in `shared/ui/svgs/`.
  Keep domain modals under the owning domain's `components/`.

## Presentation and styles

- Use named components. Start without props and add only data or behavior the component
  needs. Use `FC<ComponentProps<'div'>>` for primitives that forward native attributes.
- Expose `className` when a reusable layout, icon or avatar needs external positioning.
  Use `cn` or `cva` when combining conditional classes or variants.
- Leave generated `shared/ui/shadcn/` primitives and `shared/styles/shadcn.css` untouched.
- Put font wiring in `shared/styles/fonts.ts`. Put each custom global CSS concern in its
  own file under `shared/styles/` and import it from `shared/styles/index.css`.
