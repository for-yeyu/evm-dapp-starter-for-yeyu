import { Hono } from 'hono'

export const honoApp = new Hono().basePath('/api')

honoApp.get('/health', (context) => {
  return context.json({ status: 'ok' })
})
