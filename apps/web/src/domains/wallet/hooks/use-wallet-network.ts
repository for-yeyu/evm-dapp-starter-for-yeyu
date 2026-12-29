import { useChainId, useConnection } from 'wagmi'
import { resolveWalletNetwork } from '../utils/resolve-wallet-network'

export function useWalletNetwork() {
  const chainId = useChainId()
  const { chainId: connectorChainId } = useConnection()

  return resolveWalletNetwork(chainId, connectorChainId)
}
