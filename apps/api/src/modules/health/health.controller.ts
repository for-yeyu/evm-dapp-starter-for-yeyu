import type { AppEnv } from '../../lib/http/request-context.ts'
import { Hono } from 'hono'
import { healthService } from './health.service.ts'

export const healthController = new Hono<AppEnv>()

healthController.get('/', (context) => {
  return context.json(healthService.getOverview())
})

healthController.get('/health', (context) => {
  return context.json(healthService.getHealth())
})
