import { describe, expect, it } from 'vite-plus/test'
import { parseApiConfig } from '../server.ts'

describe('parseApiConfig', () => {
  it('parses comma-separated CORS origins, port, and trimmed service name', () => {
    expect(
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: ' production ',
        API_PORT: '3333',
        API_SERVICE_NAME: ' evm-dapp-api ',
        API_CORS_ORIGINS: 'http://localhost:2233, https://app.example.com ',
      }),
    ).toEqual({
      environment: 'production',
      port: 3333,
      serviceName: 'evm-dapp-api',
      corsOrigins: ['http://localhost:2233', 'https://app.example.com'],
    })
  })

  it('normalizes wildcard CORS origins and blank optional service name', () => {
    expect(
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        API_PORT: '2222',
        API_SERVICE_NAME: '   ',
        API_CORS_ORIGINS: ' * ',
      }),
    ).toEqual({
      environment: 'development',
      port: 2222,
      serviceName: undefined,
      corsOrigins: '*',
    })
  })

  it('rejects out-of-range ports or malformed CORS origins', () => {
    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        API_PORT: '0',
        API_CORS_ORIGINS: '*',
      }),
    ).toThrow()

    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'development',
        API_PORT: '65536',
        API_CORS_ORIGINS: '*',
      }),
    ).toThrow()

    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'production',
        API_PORT: '3333',
        API_CORS_ORIGINS: '   ',
      }),
    ).toThrow()

    expect(() =>
      parseApiConfig({
        NEXT_PUBLIC_ENVIRONMENT: 'production',
        API_PORT: '3333',
        API_CORS_ORIGINS: 'invalid-origin',
      }),
    ).toThrow()
  })
})
