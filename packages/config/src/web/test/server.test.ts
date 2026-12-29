import { describe, expect, it } from 'vite-plus/test'
import { parseWebConfig } from '../server.ts'

const validProjectId = '83333dd2a970d5644e1318f9370b15a1'

describe('parseWebConfig', () => {
  it('validates and trims Web environment variables', () => {
    expect(
      parseWebConfig({
        NEXT_PUBLIC_ENVIRONMENT: ' production ',
        NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: ` ${validProjectId} `,
        NEXT_PUBLIC_API_BASE_URL: ' https://api.example.com// ',
      }),
    ).toEqual({
      environment: 'production',
      walletConnectProjectId: validProjectId,
      apiBaseUrl: 'https://api.example.com',
    })
  })

  it('treats omitted or blank NEXT_PUBLIC_API_BASE_URL as undefined', () => {
    expect(
      parseWebConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: validProjectId,
        NEXT_PUBLIC_API_BASE_URL: '   ',
      }),
    ).toEqual({
      environment: 'development',
      walletConnectProjectId: validProjectId,
      apiBaseUrl: undefined,
    })
  })

  it('rejects invalid environment, project ID, or API base URL', () => {
    expect(() =>
      parseWebConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'staging',
        NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: validProjectId,
      }),
    ).toThrow()

    expect(() =>
      parseWebConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: 'short-hex',
      }),
    ).toThrow()

    expect(() =>
      parseWebConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID: validProjectId,
        NEXT_PUBLIC_API_BASE_URL: 'not-a-valid-url',
      }),
    ).toThrow()
  })
})
