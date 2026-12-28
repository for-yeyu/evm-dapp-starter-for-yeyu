import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  plugins: [tsconfigPaths()],
  fmt: {
    singleQuote: true,
    semi: false,
    ignorePatterns: ['.next/**', 'coverage/**', 'public/**'],
  },
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    ignorePatterns: ['.next/**', 'coverage/**', 'public/**'],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vite-plus/vitest-matcher-types': 'error',
    },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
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
      include: ['src/api/**/*.ts', 'src/configs/**/*.ts', 'src/lib/**/*.ts', 'src/app/api/**/*.ts'],
      exclude: ['src/**/test/**', 'src/**/types/**', 'src/**/*.d.ts', 'src/lib/utils/shadcn/**'],
    },
  },
})
