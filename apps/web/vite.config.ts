import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vite-plus'
import { createTestConfig } from '../../vitest.shared.ts'

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: createTestConfig({
    include: [
      'src/domains/**/api/**/*.ts',
      'src/domains/**/store/**/*.ts',
      'src/domains/**/utils/**/*.ts',
      'src/shared/config/**/*.ts',
      'src/shared/lib/**/*.ts',
      'src/app/api/**/*.ts',
    ],
    exclude: ['src/**/types/**', 'src/shared/lib/utils/cn.ts'],
  }),
})
