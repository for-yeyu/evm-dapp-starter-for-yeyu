---
name: styles-conventions
description: Use when adding global styles, font setup, or CSS imports under apps/web/src/shared/styles.
---

# Styles Conventions

## Scope

Applies to `apps/web/src/shared/styles/**`.

## Hard Rules

1. Do not manually modify `apps/web/src/shared/styles/shadcn.css`.
2. Configure fonts through `apps/web/src/shared/styles/fonts.ts`.
3. For custom global CSS, create a dedicated `.css` file in `apps/web/src/shared/styles/`.
4. Import custom global style files from `apps/web/src/shared/styles/index.css`.

Example:

```css
@import './scrollbar.css';
```

## Workflow

1. Add a dedicated style file for new global behavior in `apps/web/src/shared/styles/`.
2. Keep style concerns separated by file purpose.
3. Wire the file through `apps/web/src/shared/styles/index.css`.
4. Avoid mixing generated theme definitions with custom application styles.

## Review Checklist

- `shadcn.css` is unchanged.
- Font changes live in `fonts.ts`.
- New global CSS lives in a dedicated file imported by `index.css`.

## References

- `apps/web/src/shared/styles/README.md`
