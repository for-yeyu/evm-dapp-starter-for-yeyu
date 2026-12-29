import type { TestUserConfig } from 'vite-plus'

export function createTestConfig(
  coverage: { include?: string[]; exclude?: string[] } = {},
): TestUserConfig {
  const { include = ['src/**/*.ts'], exclude = [] } = coverage

  return {
    globals: true,
    include: ['src/**/test/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include,
      exclude: ['src/**/test/**', 'src/**/*.d.ts', ...exclude],
    },
  }
}
