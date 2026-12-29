# Shared UI (`apps/web/src/shared/ui`)

`src/shared/ui` holds global runtime handlers, generated `shadcn/ui` primitives, and
domain-agnostic reusable visual elements. The application provider composition belongs
under `src/widgets` because it composes wallet-domain capabilities.

## Directory layout

```text
apps/web/src/shared/ui/
  providers/   # Global client handlers such as ErrorHandler
  shadcn/      # Generated shadcn/ui Base UI (base-vega) primitives
  svgs/        # Optional cross-domain SVG icon components
```

## Usage rules

1. **`shadcn/` primitives**:
   - Configured by [components.json](../../../components.json) (`style: "base-vega"`, powered by `@base-ui/react` and `@/shared/lib/utils/cn`).
   - Treat files in `shadcn/` as generated primitives: add or update components through the `shadcn` CLI rather than hand-editing generated internals or modifying `cn.ts`.
   - Note that Base UI triggers use the `render` prop (for example `<DropdownMenuTrigger render={<Button variant="outline" />}>`) instead of Radix `asChild`.
2. **`providers/`**:
   - Reserve global handlers and provider primitives for this directory.
   - Compose application-level providers under `src/widgets/` so `shared` stays domain-agnostic.
   - Never create React Context providers here for business or feature state; use Zustand stores inside `src/domains/<domain>/store/`.
3. **Placement boundaries**:
   - Cross-domain page layout blocks (such as `Header`, `Sidebar`, and `Footer`) belong in [src/widgets](../../widgets/README.md).
   - Feature-specific UI components and modals belong in `src/domains/<domain>/components/`.
   - Never create `index.ts` or `index.tsx` barrel exports.
