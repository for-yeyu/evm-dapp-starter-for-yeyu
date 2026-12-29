import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('appConfig', () => {
  it('exposes validated API runtime configuration', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'development')
    vi.stubEnv('API_PORT', '2222')
    vi.stubEnv('API_SERVICE_NAME', 'evm-dapp-api')
    vi.stubEnv('API_CORS_ORIGINS', 'http://localhost:2233, https://app.example.com')

    const { appConfig } = await import('../app.ts')

    expect(appConfig).toEqual({
      environment: 'development',
      port: 2222,
      serviceName: 'evm-dapp-api',
      corsOrigins: ['http://localhost:2233', 'https://app.example.com'],
    })
  })

  it('rejects wildcard CORS origins during production startup', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'production')
    vi.stubEnv('API_PORT', '3333')
    vi.stubEnv('API_CORS_ORIGINS', '*')

    await expect(import('../app.ts')).rejects.toThrow('Production requires explicit CORS origins')
  })

  it('rejects malformed CORS origins or ports', async () => {
    const { parseApiConfig } = await import('@repo/config/api/server')

    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'production',
        API_PORT: '3333',
        API_CORS_ORIGINS: 'not-a-valid-url',
      }),
    ).toThrow()

    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        API_PORT: '70000',
        API_CORS_ORIGINS: '*',
      }),
    ).toThrow()
  })
})
