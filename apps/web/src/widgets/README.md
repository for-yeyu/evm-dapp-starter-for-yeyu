# Layout Widgets

`apps/web/src/widgets` holds cross-domain composite UI blocks such as navigation
headers, sidebars and footers. Widgets sit between the App Router shell (`src/app`)
and business domains (`src/domains`), following `app -> widgets -> domains -> shared`.

## Structure

Each widget lives in its own lowercase kebab-case directory with concrete files (no
`index.ts` barrel exports):

```text
apps/web/src/widgets/<widget>/
  <widget>.tsx         # Widget composition entry (for example header.tsx)
  <child-piece>.tsx    # Focused kebab-case subcomponents when needed
```

## Included widgets

| Widget   | Entry                       | Responsibility                                                                                       |
| -------- | --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `header` | [Header](header/header.tsx) | Displays the application title and composes [wallet controls](../domains/README.md#included-domains) |
