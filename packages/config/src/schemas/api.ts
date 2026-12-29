import { z } from 'zod'
import { environmentSchema } from './environment.ts'

const corsOriginSchema = z
  .string()
  .regex(/^https?:\/\/[^/\\?#@*\s]+\/?$/i, 'Expected an explicit HTTP(S) origin')
  .pipe(z.url())
  .transform((value) => new URL(value).origin)

const corsOriginsSchema = z
  .string()
  .trim()
  .transform((value) =>
    value === '*' ? ('*' as const) : value.split(',').map((item) => item.trim()),
  )
  .pipe(z.union([z.literal('*'), z.array(corsOriginSchema).min(1)]))

const optionalServiceNameSchema = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .optional()

export const apiEnvSchema = z
  .object({
    NEXT_PUBLIC_ENVIRONMENT: environmentSchema,
    API_PORT: z.coerce.number().int().min(1).max(65535),
    API_SERVICE_NAME: optionalServiceNameSchema,
    API_CORS_ORIGINS: corsOriginsSchema,
  })
  .refine((env) => env.NEXT_PUBLIC_ENVIRONMENT === 'development' || env.API_CORS_ORIGINS !== '*', {
    path: ['API_CORS_ORIGINS'],
    message: 'Production requires explicit CORS origins',
  })
