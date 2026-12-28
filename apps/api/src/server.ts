import { serve } from '@hono/node-server'
import { apiConfig } from 'config/api/server'
import { honoApp } from './app.ts'

serve({
  fetch: honoApp.fetch,
  port: apiConfig.port,
})

console.log(`API server listening on http://localhost:${apiConfig.port}`)
