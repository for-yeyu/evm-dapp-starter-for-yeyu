export default {
  ignore: {
    rules: ['react/no-danger', 'jsx-a11y/no-autofocus', 'react-doctor/require-pnpm-hardening'],
    files: ['src/shared/ui/shadcn/**', 'src/shared/lib/utils/cn.ts'],
    overrides: [
      {
        files: ['package.json'],
        rules: ['deslop/unused-dependency'],
      },
      {
        files: ['components/modules/diff/**'],
        rules: ['react-doctor/no-array-index-as-key', 'react-doctor/no-render-in-render'],
      },
      {
        files: ['components/search/HighlightedSnippet.tsx'],
        rules: ['react/no-danger'],
      },
    ],
  },
}
