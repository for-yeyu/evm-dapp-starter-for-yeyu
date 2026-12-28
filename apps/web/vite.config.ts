import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'

const sourcePath = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': sourcePath,
    },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
  },
})
