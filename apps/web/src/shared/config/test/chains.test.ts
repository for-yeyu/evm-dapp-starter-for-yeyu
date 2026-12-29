import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('chainConfig', () => {
  it('selects Sepolia in development and defines multi-endpoint RPC URLs', async () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'development')

    const { ChainId, chainConfig } = await import('../chains')

    expect(chainConfig.supportedChainIds).toEqual([ChainId.Sepolia])
    expect(chainConfig.supportedChains.map((chain) => chain.id)).toEqual([ChainId.Sepolia])
    expect(chainConfig.rpcUrls[ChainId.Sepolia].length).toBeGreaterThan(1)
  })

  it('selects Mainnet in production and defines multi-endpoint RPC URLs', async () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'production')

    const { ChainId, chainConfig } = await import('../chains')

    expect(chainConfig.supportedChainIds).toEqual([ChainId.Mainnet])
    expect(chainConfig.supportedChains.map((chain) => chain.id)).toEqual([ChainId.Mainnet])
    expect(chainConfig.rpcUrls[ChainId.Mainnet].length).toBeGreaterThan(1)
  })
})
