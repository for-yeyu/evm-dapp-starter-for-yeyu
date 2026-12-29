import { apiEnvSchema } from '../schemas/api.ts'
import { readApiEnv } from './env.ts'

export const parseApiConfig = (rawEnv: Record<string, string | undefined>) => {
  const apiEnv = apiEnvSchema.parse(rawEnv)

  return {
    environment: apiEnv.NEXT_PUBLIC_ENVIRONMENT,
    port: apiEnv.API_PORT,
    serviceName: apiEnv.API_SERVICE_NAME,
    corsOrigins: apiEnv.API_CORS_ORIGINS,
  }
}

export const apiConfig = parseApiConfig(readApiEnv())
