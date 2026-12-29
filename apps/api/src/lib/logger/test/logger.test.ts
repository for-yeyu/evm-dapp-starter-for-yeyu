import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('logger', () => {
  it('uses info level and structured bindings in production', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'production')
    vi.stubEnv('API_PORT', '3333')
    vi.stubEnv('API_SERVICE_NAME', 'evm-dapp-api')
    vi.stubEnv('API_CORS_ORIGINS', 'https://app.example.com')

    const { logger } = await import('../logger.ts')

    expect(logger.level).toBe('info')
    expect(logger.bindings()).toMatchObject({
      service: 'evm-dapp-api',
      environment: 'production',
    })
  })

  it('uses debug level and omits service binding when API_SERVICE_NAME is unset in development', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'development')
    vi.stubEnv('API_PORT', '2222')
    vi.stubEnv('API_SERVICE_NAME', undefined)
    vi.stubEnv('API_CORS_ORIGINS', 'http://localhost:2233')

    const { logger } = await import('../logger.ts')

    expect(logger.level).toBe('debug')
    expect(logger.bindings()).toEqual({
      environment: 'development',
    })
  })
})
