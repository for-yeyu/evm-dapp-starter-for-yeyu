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
    },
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
        'apps/web/src/api/**/*.ts',
        'apps/web/src/configs/**/*.ts',
        'apps/web/src/lib/**/*.ts',
        'apps/web/src/app/api/**/*.ts',
        'apps/web/src/server/**/*.ts',
      ],
      exclude: [
        'apps/web/src/**/test/**',
        'apps/web/src/**/types/**',
        'apps/web/src/**/*.d.ts',
        'apps/web/src/lib/utils/shadcn/**',
      ],
    },
  },
})
