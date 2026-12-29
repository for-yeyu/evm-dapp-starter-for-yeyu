import { useDisconnect } from 'wagmi'

export function useWalletDisconnect() {
  const { mutate, isPending } = useDisconnect()

  return { disconnect: () => mutate(), isPending }
}
