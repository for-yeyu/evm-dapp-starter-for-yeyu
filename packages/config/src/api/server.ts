import { z } from 'zod'
import { environmentValues } from '../shared/environment.ts'
import { readApiEnv } from './env.ts'

const corsOriginsSchema = z
  .string()
  .transform((value) => {
    const origins = value
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)

    return origins.length === 1 && origins[0] === '*' ? ('*' as const) : origins
  })
  .pipe(z.union([z.literal('*'), z.array(z.url()).min(1)]))

const optionalServiceNameSchema = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .optional()

const apiEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: z.string().trim().pipe(z.enum(environmentValues)),
  API_PORT: z.coerce.number().int().min(1).max(65535),
  API_SERVICE_NAME: optionalServiceNameSchema,
  API_CORS_ORIGINS: corsOriginsSchema,
})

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
