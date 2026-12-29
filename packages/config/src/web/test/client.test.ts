import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('webConfig (client)', () => {
  it('exposes trimmed public Web configuration and normalizes optional apiBaseUrl', async () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', ' production ')
    vi.stubEnv('NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID', ' 83333dd2a970d5644e1318f9370b15a1 ')
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', ' https://api.example.com/// ')

    const { webConfig } = await import('../client.ts')

    expect(webConfig).toEqual({
      environment: 'production',
      appName: 'Evm Dapp Starter',
      walletConnectProjectId: '83333dd2a970d5644e1318f9370b15a1',
      apiBaseUrl: 'https://api.example.com',
    })
  })

  it('sets apiBaseUrl to undefined when NEXT_PUBLIC_API_BASE_URL is blank', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', '   ')

    const { webConfig } = await import('../client.ts')

    expect(webConfig.apiBaseUrl).toBeUndefined()
  })

  it('rejects invalid NEXT_PUBLIC_ENVIRONMENT values', async () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'staging')

    await expect(import('../client.ts')).rejects.toThrow('Invalid NEXT_PUBLIC_ENVIRONMENT')
  })

  it('rejects malformed NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID values', async () => {
    vi.stubEnv('NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID', 'invalid-project-id')

    await expect(import('../client.ts')).rejects.toThrow(
      'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id',
    )
  })
})
