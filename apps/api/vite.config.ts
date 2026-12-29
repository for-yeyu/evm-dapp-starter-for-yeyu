import { defineConfig } from 'vite-plus'
import { createTestConfig } from '../../vitest.shared.ts'

export default defineConfig({
  test: createTestConfig({
    exclude: ['src/server.ts', 'src/lib/http/request-context.ts'],
  }),
})
