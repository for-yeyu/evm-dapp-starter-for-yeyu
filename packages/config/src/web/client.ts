import type { Environment } from '../shared/environment.ts'
import { readWebEnv } from './env.ts'

export type { Environment } from '../shared/environment.ts'

const webEnv = readWebEnv()

export const webConfig = {
  environment: webEnv.NEXT_PUBLIC_ENVIRONMENT as Environment,
  appName: 'Evm Dapp Starter',
  walletConnectProjectId: webEnv.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID as string,
}
