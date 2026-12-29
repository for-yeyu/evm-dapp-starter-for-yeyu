import { useConnection } from 'wagmi'

export function useWalletAccount() {
  return useConnection().address
}
