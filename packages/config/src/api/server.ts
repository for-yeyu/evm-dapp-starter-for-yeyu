import { z } from 'zod'
import { environmentValues } from '../shared/environment.ts'
import { readApiEnv } from './env.ts'

const apiEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: z.enum(environmentValues),
  API_PORT: z.coerce.number().int().min(1).max(65535),
})

const apiEnv = apiEnvSchema.parse(readApiEnv())

export const apiConfig = {
  environment: apiEnv.NEXT_PUBLIC_ENVIRONMENT,
  port: apiEnv.API_PORT,
}
