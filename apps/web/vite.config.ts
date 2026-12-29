import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    include: ['src/**/test/**/*.test.ts'],
    passWithNoTests: true,
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'src/domains/**/api/**/*.ts',
        'src/domains/**/store/**/*.ts',
        'src/domains/**/utils/**/*.ts',
        'src/shared/config/**/*.ts',
        'src/shared/lib/**/*.ts',
        'src/app/api/**/*.ts',
      ],
      exclude: ['src/**/test/**', 'src/**/types/**', 'src/**/*.d.ts', 'src/shared/lib/utils/cn.ts'],
    },
  },
})
