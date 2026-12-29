import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { readEnvironment } from '../env.ts'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('readEnvironment', () => {
  it('reads all declared Web and API environment variables', () => {
    vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'production')
    vi.stubEnv('NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID', '83333dd2a970d5644e1318f9370b15a1')
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.com')
    vi.stubEnv('API_PORT', '3333')
    vi.stubEnv('API_SERVICE_NAME', 'evm-dapp-api')
    vi.stubEnv('API_CORS_ORIGINS', 'https://app.example.com')

    expect(readEnvironment()).toEqual({
      NEXT_PUBLIC_ENVIRONMENT: 'production',
      NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: '83333dd2a970d5644e1318f9370b15a1',
      NEXT_PUBLIC_API_BASE_URL: 'https://api.example.com',
      API_PORT: '3333',
      API_SERVICE_NAME: 'evm-dapp-api',
      API_CORS_ORIGINS: 'https://app.example.com',
    })
  })
})
