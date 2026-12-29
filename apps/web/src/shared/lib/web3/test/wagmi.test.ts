import { BaseError as WagmiBaseError } from '@wagmi/core'
import {
  createClient,
  BaseError as ViemBaseError,
  UserRejectedRequestError as ViemUserRejectedRequestError,
} from 'viem'
import { sepolia } from 'viem/chains'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { appConfig } from '@/shared/config/app'
import { chainConfig } from '@/shared/config/chains'
import { UnknownEvmError, UserRejectedRequestError } from '../../errors/evm'
import { convertMaybeEvmError, createChainTransport, wagmiConfig } from '../wagmi'

describe('wagmiConfig', () => {
  it('enables SSR mode and builds fallback transports from static chainConfig.rpcUrls', () => {
    const chainId = chainConfig.supportedChainIds[0]
    const client = wagmiConfig.getClient({ chainId })

    expect(wagmiConfig._internal.ssr).toBe(true)
    expect(client.chain.id).toBe(chainId)
    expect(client.transport.type).toBe('fallback')
    expect(client.transport.transports).toHaveLength(chainConfig.rpcUrls[chainId].length)
  })
})

describe('createChainTransport', () => {
  it('uses a single HTTP transport when one RPC URL is configured', () => {
    const client = createClient({
      chain: sepolia,
      transport: createChainTransport(['https://rpc.example.com']),
    })

    expect(client.transport.type).toBe('http')
  })

  it('uses a fallback transport when multiple RPC URLs are configured', () => {
    const client = createClient({
      chain: sepolia,
      transport: createChainTransport([
        'https://primary.rpc.example',
        'https://backup.rpc.example',
      ]),
    })

    expect(client.transport.type).toBe('fallback')
    expect('transports' in client.transport ? client.transport.transports : undefined).toHaveLength(
      2,
    )
  })
})

describe('wagmiConfig browser connectors', () => {
  afterEach(() => {
    vi.doUnmock('@rainbow-me/rainbowkit')
    vi.resetModules()
    vi.unstubAllGlobals()
  })

  it('loads default wallet connectors when window is available', async () => {
    const getDefaultWallets = vi.fn(() => ({ connectors: [] }))

    vi.resetModules()
    vi.doMock('@rainbow-me/rainbowkit', () => ({ getDefaultWallets }))
    vi.stubGlobal('window', {
      addEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      removeEventListener: vi.fn(),
    })

    await import('../wagmi')

    expect(getDefaultWallets).toHaveBeenCalledWith({
      appName: appConfig.appName,
      projectId: appConfig.walletConnectProjectId,
    })
  })
})

describe('convertMaybeEvmError', () => {
  it('converts Wagmi errors to UnknownEvmError', () => {
    const error = new WagmiBaseError('wagmi failure')
    const result = convertMaybeEvmError(error)

    expect(result).toBeInstanceOf(UnknownEvmError)
    expect(result.message).toBe('wagmi failure')
    expect(result.cause).toBe(error)
  })

  it('converts user rejection errors to UserRejectedRequestError', () => {
    const error = new ViemUserRejectedRequestError(new Error('rejected'))
    const result = convertMaybeEvmError(error)

    expect(result).toBeInstanceOf(UserRejectedRequestError)
    expect(result.message).toBe('User rejected request.')
    expect(result.cause).toBe(error)
  })

  it('converts other Viem errors to UnknownEvmError', () => {
    const error = new ViemBaseError('viem failure')
    const result = convertMaybeEvmError(error)

    expect(result).toBeInstanceOf(UnknownEvmError)
    expect(result.message).toBe('viem failure')
    expect(result.cause).toBe(error)
  })

  it('returns regular errors unchanged', () => {
    const error = new Error('regular failure')

    expect(convertMaybeEvmError(error)).toBe(error)
  })
})
