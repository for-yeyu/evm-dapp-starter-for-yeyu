import { defineConfig } from 'vite-plus'

export default defineConfig({
  lint: {
    ignorePatterns: ['**/coverage/**'],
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
    include: ['src/**/test/**/*.test.ts'],
    passWithNoTests: true,
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/server.ts',
        'src/lib/http/request-context.ts',
        'src/**/test/**',
        'src/**/*.d.ts',
      ],
    },
  },
})
