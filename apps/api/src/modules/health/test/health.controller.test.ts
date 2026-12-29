import { describe, expect, it, vi } from 'vite-plus/test'

vi.mock('../../../lib/logger/logger.ts', () => {
  const childLogger = {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }

  return {
    logger: {
      child: vi.fn(() => childLogger),
      warn: vi.fn(),
      error: vi.fn(),
    },
  }
})

import { honoApp } from '../../../app.ts'

describe('healthController', () => {
  it('returns service overview on GET /api with x-request-id and security headers', async () => {
    const response = await honoApp.request('/api')

    expect(response.status).toBe(200)
    expect(response.headers.get('x-request-id')).toBeTruthy()
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    await expect(response.json()).resolves.toEqual({
      message: 'Hello Hono~',
      service: 'evm-dapp-api',
      environment: 'development',
    })
  })

  it('returns ok status on GET /api/health and regenerates invalid request IDs', async () => {
    const response = await honoApp.request('/api/health', {
      headers: {
        'x-request-id': 'invalid request id with spaces',
      },
    })

    expect(response.status).toBe(200)
    expect(response.headers.get('x-request-id')).not.toBe('invalid request id with spaces')
    expect(response.headers.get('cache-control')).toBe('no-store')
    await expect(response.json()).resolves.toEqual({
      status: 'ok',
    })
  })

  it('reports readiness without caching the result', async () => {
    const response = await honoApp.request('/api/health/ready')

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    await expect(response.json()).resolves.toEqual({ status: 'ready' })
  })

  it('withdraws readiness while keeping liveness during shutdown', async () => {
    vi.resetModules()
    const { honoApp: drainingApp } = await import('../../../app.ts')
    const { healthService } = await import('../health.service.ts')

    healthService.beginShutdown()
    const readiness = await drainingApp.request('/api/health/ready')
    const liveness = await drainingApp.request('/api/health')

    expect(readiness.status).toBe(503)
    expect(readiness.headers.get('cache-control')).toBe('no-store')
    await expect(readiness.json()).resolves.toEqual({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Service unavailable' },
    })
    expect(liveness.status).toBe(200)
  })

  it('allows configured CORS origins and blocks unconfigured origins', async () => {
    const allowed = await honoApp.request('/api/health', {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:2233',
        'Access-Control-Request-Method': 'GET',
      },
    })

    expect(allowed.status).toBe(204)
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://localhost:2233')
    expect(allowed.headers.get('access-control-expose-headers')).toContain('x-request-id')

    const denied = await honoApp.request('/api/health', {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'GET',
      },
    })

    expect(denied.status).toBe(204)
    expect(denied.headers.get('access-control-allow-origin')).toBeNull()
  })

  it('returns 404 NOT_FOUND for unknown routes under /api', async () => {
    const response = await honoApp.request('/api/does-not-exist')

    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Not found',
      },
    })
  })
})
