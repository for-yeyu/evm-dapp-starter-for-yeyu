import type { Environment } from '../shared/environment.ts'
import { readWebEnv } from './env.ts'

export type { Environment } from '../shared/environment.ts'

const resolveEnvironment = (value: string | undefined): Environment => {
  const trimmed = value?.trim()
  if (trimmed === 'development' || trimmed === 'production') {
    return trimmed
  }

  throw new Error(
    `Invalid NEXT_PUBLIC_ENVIRONMENT: expected "development" or "production", received ${JSON.stringify(value)}`,
  )
}

const resolveWalletConnectProjectId = (value: string | undefined): string => {
  const trimmed = value?.trim()
  if (trimmed && /^[0-9a-f]{32}$/i.test(trimmed)) {
    return trimmed
  }

  throw new Error('NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id')
}

const normalizeOptionalUrl = (value: string | undefined) => {
  const trimmed = value?.trim().replace(/\/+$/, '')
  return trimmed ? trimmed : undefined
}

const webEnv = readWebEnv()

export const webConfig = {
  environment: resolveEnvironment(webEnv.NEXT_PUBLIC_ENVIRONMENT),
  appName: 'Evm Dapp Starter',
  walletConnectProjectId: resolveWalletConnectProjectId(
    webEnv.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
  ),
  apiBaseUrl: normalizeOptionalUrl(webEnv.NEXT_PUBLIC_API_BASE_URL),
}
