import { z } from 'zod'
import { environmentSchema } from './environment.ts'

const optionalUrlSchema = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value.replace(/\/+$/, '')))
  .pipe(z.url().optional())
  .optional()

export const webEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: environmentSchema,
  NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: z
    .string()
    .trim()
    .regex(/^[0-9a-f]{32}$/i, 'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id'),
  NEXT_PUBLIC_API_BASE_URL: optionalUrlSchema,
})
