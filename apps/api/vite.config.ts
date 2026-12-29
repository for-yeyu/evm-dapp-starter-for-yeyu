import { defineConfig } from 'vite-plus'

export default defineConfig({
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
