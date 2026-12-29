# Global Styles & Fonts (`apps/web/src/shared/styles`)

`src/shared/styles` owns the global CSS entrypoint, `shadcn/ui` theme tokens, and
Next.js Google Font definitions mounted in `src/app/layout.tsx`.

## Stylesheet import order (`index.css`)

Keep imports in [index.css](index.css) in this order so CSS layers resolve predictably:

1. `tailwindcss`: registers `@layer theme, base, components, utilities` and Tailwind Preflight resets.
2. `tw-animate-css`: registers animation utilities.
3. `@rainbow-me/rainbowkit/styles.css`: loads RainbowKit modal styles (`[data-rk]`).
4. `./shadcn.css`: defines light/dark OKLCH theme tokens, `@theme inline` mappings, and `@layer base` defaults (`border-border`, `outline-ring/50`, `bg-background`, `text-foreground`). Importing `shadcn.css` after `tailwindcss` ensures `border-border` overrides Preflight's `border: 0 solid` reset.

## Usage rules

1. **Do not manually edit [shadcn.css](shadcn.css)**: treat it as theme token infrastructure managed alongside `shadcn/ui`.
2. **Custom global styles**: if genuine global CSS (such as custom scrollbars or keyframes) is needed, create a dedicated `<purpose>.css` file in this directory and `@import` it from `index.css`. Prefer inline Tailwind utility classes inside components for UI styling.
3. **Fonts**: configure all web fonts in [fonts.ts](fonts.ts) via `next/font` CSS variables (`--font-sans`, `--font-mono`) and apply `fontsClassName` on `<body>`.
