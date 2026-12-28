import { defineConfig } from 'vite-plus'

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/test/**/*.test.ts'],
    passWithNoTests: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/test/**', 'src/**/*.d.ts'],
    },
  },
})
