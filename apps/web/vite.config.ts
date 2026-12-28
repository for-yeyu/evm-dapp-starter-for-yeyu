import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'

const sourcePath = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': sourcePath,
    },
  },
  lint: {
    ignorePatterns: ['**/.next/**', '**/coverage/**', '**/public/**'],
    rules: {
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
        files: ['vitest.setup.ts'],
        rules: {
          'no-restricted-properties': 'off',
        },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
  },
})
