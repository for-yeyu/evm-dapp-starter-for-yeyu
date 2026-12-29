# Layout Widgets (`apps/web/src/widgets`)

`src/widgets` contains cross-domain composite layout blocks (such as navigation headers,
sidebars, and footers) that sit between the App Router shell (`src/app`) and business
domains (`src/domains`).

Dependency direction:

```text
src/app -> src/widgets -> src/domains -> src/shared
```

## Directory layout

Place each widget in its own lowercase kebab-case folder using concrete filenames:

```text
apps/web/src/widgets/<widget>/
  <widget>.tsx         # Widget composition entry (for example header.tsx)
  <child-piece>.tsx    # Optional focused kebab-case subcomponents
```

The `app-providers` widget is the application-level composition boundary for React
Query, Wagmi, RainbowKit, global handlers, and other framework providers that need to
compose domain capabilities.

## Usage rules

1. Put a UI block in `src/widgets` only when it is a **page-level or cross-domain layout block** that composes controls or state from one or more domains (for example, a `Header` composing wallet connection and network selection).
2. Domain-agnostic atomic UI primitives belong in [src/shared/ui](../shared/ui/README.md), not `src/widgets`.
3. Single-domain sections and modals belong in `src/domains/<domain>/components/`, not `src/widgets`.
4. Never create `index.ts` or `index.tsx` barrel exports; import concrete files such as `@/widgets/header/header`.
