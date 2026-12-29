import { z } from 'zod'
import {
  normalizeApiBaseUrl,
  walletConnectProjectIdMessage,
  walletConnectProjectIdPattern,
} from '../web/values.ts'
import { environmentSchema } from './environment.ts'

const optionalUrlSchema = z
  .string()
  .optional()
  .transform(normalizeApiBaseUrl)
  .pipe(z.url().optional())

export const webEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: environmentSchema,
  NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: z
    .string()
    .trim()
    .regex(walletConnectProjectIdPattern, walletConnectProjectIdMessage),
  NEXT_PUBLIC_API_BASE_URL: optionalUrlSchema,
})
