import { webEnvSchema } from '../schemas/web.ts'
import { readWebEnv } from './env.ts'

export type { Environment } from '../shared/environment.ts'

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
