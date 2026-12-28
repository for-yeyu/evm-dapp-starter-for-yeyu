import pino from 'pino'
import { appConfig } from '../../config/app.ts'

export const logger = pino({
  level: appConfig.environment === 'production' ? 'info' : 'debug',
  transport:
    appConfig.environment === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            ignore: 'pid,hostname',
            singleLine: true,
            translateTime: 'SYS:standard',
          },
        }
      : undefined,
  base: {
    ...(appConfig.serviceName ? { service: appConfig.serviceName } : {}),
    environment: appConfig.environment,
  },
  serializers: {
    err: pino.stdSerializers.err,
  },
})

export type Logger = typeof logger
