import { chainConfig } from '@/shared/config/chains'

export function resolveWalletNetwork(activeChainId: number, connectorChainId: number | undefined) {
  const chainId = chainConfig.supportedChainIds.find((id) => id === activeChainId)
  if (chainId === undefined) {
    throw new Error(`Unconfigured wagmi chain: ${activeChainId}`)
  }

  return {
    chainId,
    isWrongNetwork: connectorChainId != null && connectorChainId !== chainId,
  }
}
