import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('apiConfig', () => {
  it('defaults apiBaseUrl to undefined when NEXT_PUBLIC_API_BASE_URL is unset or blank', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', '   ')

    const { apiConfig } = await import('../api')

    expect(apiConfig).toEqual({
      apiBaseUrl: undefined,
    })
  })

  it('normalizes trailing slashes on NEXT_PUBLIC_API_BASE_URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:2222///')

    const { apiConfig } = await import('../api')

    expect(apiConfig).toEqual({
      apiBaseUrl: 'http://localhost:2222',
    })
  })
})
