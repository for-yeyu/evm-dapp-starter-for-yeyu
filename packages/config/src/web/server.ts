import { z } from 'zod'
import { environmentValues } from '../shared/environment.ts'
import { loadWorkspaceEnv } from './load-env.ts'
import { readWebEnv } from './env.ts'

export type { Environment } from '../shared/environment.ts'

type WebEnv = ReturnType<typeof readWebEnv>

loadWorkspaceEnv()

const webEnvSchema = z.object({
  NEXT_PUBLIC_ENVIRONMENT: z.enum(environmentValues),
  NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: z
    .string()
    .trim()
    .regex(/^[0-9a-f]{32}$/i, 'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id'),
})

const webEnv = webEnvSchema.parse(readWebEnv())

export const webConfig = {
  environment: webEnv.NEXT_PUBLIC_ENVIRONMENT,
  walletConnectProjectId: webEnv.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
}

export type WebConfig = typeof webConfig
