import type { MiddlewareHandler } from 'hono'
import type { Logger } from '../logger/logger.ts'
import type { AppEnv } from './request-context.ts'
import { requestId } from 'hono/request-id'
import { logger } from '../logger/logger.ts'

const requestIdMiddleware = requestId({ limitLength: 128 })

const logRequest = (
  requestLoggerInstance: Logger,
  data: {
    method: string
    path: string
    status: number
    durationMs: number
    userAgent?: string
  },
) => {
  if (data.status >= 500) {
    requestLoggerInstance.error(data, 'request completed')
    return
  }

  if (data.status >= 400) {
    requestLoggerInstance.warn(data, 'request completed')
    return
  }

  requestLoggerInstance.info(data, 'request completed')
}

export const requestLogger: MiddlewareHandler<AppEnv> = async (context, next) => {
  await requestIdMiddleware(context, async () => {
    const id = context.get('requestId')
    const requestLoggerInstance = logger.child({ requestId: id })
    const startedAt = performance.now()

    context.set('logger', requestLoggerInstance)

    await next()

    logRequest(requestLoggerInstance, {
      method: context.req.method,
      path: context.req.path,
      status: context.res.status,
      durationMs: Math.round(performance.now() - startedAt),
      userAgent: context.req.header('user-agent'),
    })
  })
}
