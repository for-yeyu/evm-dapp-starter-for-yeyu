import { describe, expect, it } from 'vite-plus/test'
import { chainConfig } from '@/shared/config/chains'
import { resolveWalletNetwork } from '../resolve-wallet-network'

const chainId = chainConfig.supportedChainIds[0]

describe('resolveWalletNetwork', () => {
  it.each([undefined, chainId])('accepts an absent or matching wallet chain (%s)', (walletId) => {
    expect(resolveWalletNetwork(chainId, walletId)).toEqual({ chainId, isWrongNetwork: false })
  })

  it('keeps the selected network when the wallet connects to an unsupported chain', () => {
    expect(resolveWalletNetwork(chainId, -1)).toEqual({ chainId, isWrongNetwork: true })
  })

  it('rejects an unconfigured application chain', () => {
    expect(() => resolveWalletNetwork(-1, undefined)).toThrow('Unconfigured wagmi chain')
  })
})
