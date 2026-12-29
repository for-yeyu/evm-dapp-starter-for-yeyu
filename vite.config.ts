import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    singleQuote: true,
    semi: false,
    ignorePatterns: ['**/.next/**', '**/coverage/**', '**/public/**'],
  },
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    ignorePatterns: ['**/.next/**', '**/coverage/**', '**/public/**'],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vite-plus/vitest-matcher-types': 'error',
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Read process.env only in packages/config/src/env.ts and import typed config modules instead.',
        },
      ],
    },
    overrides: [
      {
        files: ['packages/config/src/env.ts'],
        rules: {
          'no-restricted-properties': 'off',
        },
      },
    ],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    projects: ['apps/*', 'packages/*'],
  },
})
