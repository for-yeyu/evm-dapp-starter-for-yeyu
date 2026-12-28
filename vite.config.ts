import { fileURLToPath } from 'node:url'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vite-plus'

const webTsconfigPath = fileURLToPath(new URL('./apps/web/tsconfig.json', import.meta.url))
const webSourcePath = fileURLToPath(new URL('./apps/web/src', import.meta.url))

export default defineConfig({
  defaultPackage: './apps/web',
  plugins: [tsconfigPaths({ projects: [webTsconfigPath] })],
  resolve: {
    alias: {
      '@': webSourcePath,
    },
  },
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
        files: ['packages/config/src/env.ts', '**/vitest.setup.ts'],
        rules: {
          'no-restricted-properties': 'off',
        },
      },
    ],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    globals: true,
    include: ['apps/web/src/**/test/**/*.test.ts'],
    passWithNoTests: true,
    environment: 'node',
    setupFiles: ['./apps/web/vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'apps/web/src/domains/**/api/**/*.ts',
        'apps/web/src/domains/**/store/**/*.ts',
        'apps/web/src/domains/**/utils/**/*.ts',
        'apps/web/src/shared/config/**/*.ts',
        'apps/web/src/shared/lib/**/*.ts',
        'apps/web/src/app/api/**/*.ts',
      ],
      exclude: [
        'apps/web/src/**/test/**',
        'apps/web/src/**/types/**',
        'apps/web/src/**/*.d.ts',
        'apps/web/src/shared/lib/utils/cn.ts',
      ],
    },
  },
})
