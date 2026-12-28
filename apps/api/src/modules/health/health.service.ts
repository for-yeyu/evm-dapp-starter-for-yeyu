import { appConfig } from '../../config/app.ts'

export const healthService = {
  getOverview: () => ({
    message: 'Hello Hono~',
    environment: appConfig.environment,
    ...(appConfig.serviceName ? { service: appConfig.serviceName } : {}),
  }),
  getHealth: () => ({
    status: 'ok' as const,
  }),
}
