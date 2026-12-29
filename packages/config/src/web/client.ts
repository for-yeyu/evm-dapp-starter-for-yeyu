import { environmentValues } from '../shared/environment.ts'
import { readWebEnv } from './env.ts'
import {
  normalizeApiBaseUrl,
  walletConnectProjectIdMessage,
  walletConnectProjectIdPattern,
} from './values.ts'

export type { Environment } from '../shared/environment.ts'

const resolveEnvironment = (value: string | undefined) => {
  const trimmed = value?.trim()
  const environment = environmentValues.find((name) => name === trimmed)
  if (environment !== undefined) {
    return environment
  }

  const expected = environmentValues.join(' or ')
  throw new Error(
    `Invalid NEXT_PUBLIC_ENVIRONMENT: expected ${expected}, received ${JSON.stringify(value)}`,
  )
}

const resolveWalletConnectProjectId = (value: string | undefined): string => {
  const trimmed = value?.trim()
  if (trimmed && walletConnectProjectIdPattern.test(trimmed)) {
    return trimmed
  }

  throw new Error(walletConnectProjectIdMessage)
}

const webEnv = readWebEnv()

export const webConfig = {
  environment: resolveEnvironment(webEnv.NEXT_PUBLIC_ENVIRONMENT),
  appName: 'Evm Dapp Starter',
  walletConnectProjectId: resolveWalletConnectProjectId(
    webEnv.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
  ),
  apiBaseUrl: normalizeApiBaseUrl(webEnv.NEXT_PUBLIC_API_BASE_URL),
}
