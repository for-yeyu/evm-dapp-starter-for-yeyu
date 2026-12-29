import { getDefaultWallets } from '@rainbow-me/rainbowkit'
import { createConfig, BaseError as WagmiBaseError } from '@wagmi/core'
import {
  createClient,
  fallback,
  http,
  BaseError as ViemBaseError,
  UserRejectedRequestError as ViemUserRejectedRequestError,
} from 'viem'
import { appConfig } from '@/shared/config/app'
import { type ChainId, chainConfig } from '@/shared/config/chains'
import { UnknownEvmError, UserRejectedRequestError } from '../errors/evm'

export function createChainTransport(urls: readonly string[]) {
  if (urls.length <= 1) {
    return http(urls[0])
  }

  return fallback(urls.map((url) => http(url)))
}

export const wagmiConfig = createConfig({
  chains: chainConfig.supportedChains,
  ssr: true,
  client: ({ chain }) => {
    const urls = chainConfig.rpcUrls[chain.id as ChainId] ?? chain.rpcUrls.default.http
    return createClient({ chain, transport: createChainTransport(urls) })
  },
  connectors:
    typeof window !== 'undefined'
      ? getDefaultWallets({
          appName: appConfig.appName,
          projectId: appConfig.walletConnectProjectId,
        }).connectors
      : undefined,
})

export function convertMaybeEvmError(error: Error): Error {
  if (error instanceof WagmiBaseError) {
    return new UnknownEvmError(error.shortMessage, { cause: error })
  }
  if (error instanceof ViemBaseError) {
    if (error.walk((error) => error instanceof ViemUserRejectedRequestError) != null) {
      return new UserRejectedRequestError(undefined, { cause: error })
    }
    return new UnknownEvmError(error.shortMessage, { cause: error })
  }
  return error
}
