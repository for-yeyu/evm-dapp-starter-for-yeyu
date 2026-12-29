import { getDefaultWallets } from '@rainbow-me/rainbowkit'
import { createConfig } from '@wagmi/core'
import { createClient, fallback, http } from 'viem'
import { appConfig } from '@/shared/config/app'
import { type ChainId, chainConfig } from '@/shared/config/chains'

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
