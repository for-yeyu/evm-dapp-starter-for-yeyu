import { apiConfig } from '@repo/config/api/server'

export const appConfig = {
  environment: apiConfig.environment,
  port: apiConfig.port,
  serviceName: apiConfig.serviceName,
  corsOrigins: apiConfig.corsOrigins,
}
