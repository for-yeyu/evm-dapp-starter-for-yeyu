import type { SupportedChainId } from '@/shared/config/chains'
import { useSwitchChain } from 'wagmi'

export function useWalletSwitchChain() {
  const { mutate, isPending } = useSwitchChain()

  return { switchChain: (chainId: SupportedChainId) => mutate({ chainId }), isPending }
}
