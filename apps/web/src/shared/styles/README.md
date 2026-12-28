# Global styles and fonts

The [root layout](../../app/layout.tsx) imports [index.css](index.css) and applies
`fontsClassName` to the document body.

## Stylesheet order

1. RainbowKit provides wallet UI styles.
2. [shadcn.css](shadcn.css) defines light and dark color variables, Tailwind theme
   mappings, radii and base element styles.
3. Tailwind CSS supplies utilities.
4. `tw-animate-css` supplies animation utilities.

The `dark` variant in `index.css` matches the `.dark` class and its descendants.
Keep generated theme definitions in `shadcn.css` intact. Import application-wide CSS
from dedicated files in `index.css`. Keep component-specific styles with the UI.

## Fonts

[fonts.ts](fonts.ts) uses `next/font/google` to expose Manrope as `--font-sans` and
Roboto Mono as `--font-mono`. Both use the Latin subset.
