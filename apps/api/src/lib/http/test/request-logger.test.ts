import type { AppEnv } from '../request-context.ts'
import { Hono } from 'hono'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { AppError } from '../app-error.ts'
import { errorCode } from '../error-code.ts'
import { handleError } from '../error-response.ts'

const loggerMock = vi.hoisted(() => {
  const childLogger = {
    level: 'debug' as const,
    bindings: () => ({}),
    child: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }

  return {
    logger: {
      child: vi.fn(() => childLogger),
    },
    childLogger,
  }
})

vi.mock('../../logger/logger.ts', () => ({
  logger: loggerMock.logger,
}))

import { requestLogger } from '../request-logger.ts'

const createTestApp = () => {
  const app = new Hono<AppEnv>()

  app.onError(handleError)
  app.use('*', requestLogger)
  app.get('/ok', (context) => context.json({ status: 'ok' }))
  app.get('/bad', (context) => context.json({ status: 'bad' }, 400))
  app.get('/error', (context) => context.json({ status: 'error' }, 500))
  app.get('/client-error', () => {
    throw new AppError(errorCode.badRequest, 'Bad request')
  })
  app.get('/unexpected-error', () => {
    throw new Error('unexpected error')
  })

  return app
}

describe('requestLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('preserves incoming x-request-id and logs successful request metadata', async () => {
    const app = createTestApp()

    const response = await app.request('/ok', {
      headers: {
        'x-request-id': 'test-request-id',
        'user-agent': 'vitest',
      },
    })

    expect(response.status).toBe(200)
    expect(response.headers.get('x-request-id')).toBe('test-request-id')
    expect(loggerMock.logger.child).toHaveBeenCalledWith({
      requestId: 'test-request-id',
    })
    expect(loggerMock.childLogger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: '/ok',
        status: 200,
        durationMs: expect.any(Number),
        userAgent: 'vitest',
      }),
      'request completed',
    )
  })

  it('generates x-request-id when omitted and routes 4xx/5xx statuses to warn/error', async () => {
    const app = createTestApp()

    const badResponse = await app.request('/bad')
    expect(badResponse.status).toBe(400)
    expect(badResponse.headers.get('x-request-id')).toBeTruthy()
    expect(loggerMock.childLogger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ status: 400 }),
      'request completed',
    )

    const errorResponse = await app.request('/error')
    expect(errorResponse.status).toBe(500)
    expect(loggerMock.childLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({ status: 500 }),
      'request completed',
    )
  })

  it('logs completion metadata for thrown AppError and unexpected Error', async () => {
    const app = createTestApp()

    const clientErrorResponse = await app.request('/client-error')
    expect(clientErrorResponse.status).toBe(400)
    expect(loggerMock.childLogger.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: '/client-error',
        status: 400,
      }),
      'request completed',
    )

    const serverErrorResponse = await app.request('/unexpected-error')
    expect(serverErrorResponse.status).toBe(500)
    expect(loggerMock.childLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: '/unexpected-error',
        status: 500,
      }),
      'request completed',
    )
  })
})
