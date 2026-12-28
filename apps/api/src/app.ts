import type { AppEnv } from './lib/http/request-context.ts'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { appConfig } from './config/app.ts'
import { handleError, handleNotFound } from './lib/http/error-response.ts'
import { requestLogger } from './lib/http/request-logger.ts'
import { healthController } from './modules/health/health.controller.ts'

export const honoApp = new Hono<AppEnv>().basePath('/api')

honoApp.onError(handleError)
honoApp.notFound(handleNotFound)
honoApp.use('*', requestLogger)
honoApp.use('*', secureHeaders())
honoApp.use(
  '*',
  cors({
    origin: appConfig.corsOrigins,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['content-type', 'authorization', 'x-request-id'],
    exposeHeaders: ['x-request-id'],
    maxAge: 86_400,
  }),
)

honoApp.route('/', healthController)
