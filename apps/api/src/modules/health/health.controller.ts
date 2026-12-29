import type { AppEnv } from '../../lib/http/request-context.ts'
import { Hono } from 'hono'
import { AppError } from '../../lib/http/app-error.ts'
import { errorCode } from '../../lib/http/error-code.ts'
import { healthService } from './health.service.ts'

export const healthController = new Hono<AppEnv>()

healthController.get('/', (context) => {
  return context.json(healthService.getOverview())
})

healthController.get('/health', (context) => {
  context.header('Cache-Control', 'no-store')
  return context.json(healthService.getHealth())
})

healthController.get('/health/ready', (context) => {
  context.header('Cache-Control', 'no-store')
  if (!healthService.isReady()) {
    throw new AppError(errorCode.serviceUnavailable, 'Service unavailable')
  }

  return context.json({ status: 'ready' })
})
