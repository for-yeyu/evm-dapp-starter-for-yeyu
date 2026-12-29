import { serve } from '@hono/node-server'
import { honoApp } from './app.ts'
import { appConfig } from './config/app.ts'
import { logger } from './lib/logger/logger.ts'
import { healthService } from './modules/health/health.service.ts'

const server = serve(
  {
    fetch: honoApp.fetch,
    port: appConfig.port,
  },
  (info) => {
    logger.info(
      {
        port: info.port,
        url: `http://localhost:${info.port}`,
      },
      'server started',
    )
  },
)

const shutdown = async (signal: NodeJS.Signals) => {
  if (!server.listening) {
    return
  }

  healthService.beginShutdown()
  logger.info({ signal }, 'server shutting down')

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })

  logger.info('server stopped')
}

process.once('SIGINT', () => {
  void shutdown('SIGINT')
})

process.once('SIGTERM', () => {
  void shutdown('SIGTERM')
})
