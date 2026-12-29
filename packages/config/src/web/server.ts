import { z } from 'zod'
import { environmentValues } from '../shared/environment.ts'
import { readWebEnv } from './env.ts'

export type { Environment } from '../shared/environment.ts'

const optionalUrlSchema = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value.replace(/\/+$/, '')))
  .pipe(z.url().optional())
  .optional()

const webEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: z.string().trim().pipe(z.enum(environmentValues)),
  NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: z
    .string()
    .trim()
    .regex(/^[0-9a-f]{32}$/i, 'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id'),
  NEXT_PUBLIC_API_BASE_URL: optionalUrlSchema,
})

export const parseWebConfig = (rawEnv: Record<string, string | undefined>) => {
  const webEnv = webEnvSchema.parse(rawEnv)

  return {
    environment: webEnv.NEXT_PUBLIC_ENVIRONMENT,
    walletConnectProjectId: webEnv.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
    apiBaseUrl: webEnv.NEXT_PUBLIC_API_BASE_URL,
  }
}

export const webConfig = parseWebConfig(readWebEnv())

export type WebConfig = typeof webConfig
