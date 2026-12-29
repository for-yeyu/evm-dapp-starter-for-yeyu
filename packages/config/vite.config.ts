import { defineConfig } from 'vite-plus'
import { createTestConfig } from '../../vitest.shared.ts'

export default defineConfig({
  test: createTestConfig(),
})
