import { serve } from '@hono/node-server'
import { honoApp } from './app.ts'

const port = 3001

serve({
  fetch: honoApp.fetch,
  port,
})

console.log(`API server listening on http://localhost:${port}`)
