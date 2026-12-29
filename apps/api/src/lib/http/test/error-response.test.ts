import type { Logger } from '../../logger/logger.ts'
import type { AppEnv } from '../request-context.ts'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { AppError } from '../app-error.ts'
import { errorCode } from '../error-code.ts'
import { handleError, handleNotFound } from '../error-response.ts'

const mockLogger = {
  warn: vi.fn(),
  error: vi.fn(),
}

const createTestApp = () => {
  const app = new Hono<AppEnv>()

  app.onError(handleError)
  app.notFound(handleNotFound)
  app.use('*', async (context, next) => {
    context.set('logger', mockLogger as unknown as Logger)
    await next()
  })

  app.get('/app-error', () => {
    throw new AppError(errorCode.conflict, 'Order already exists')
  })
  app.get('/server-app-error', () => {
    throw new AppError(errorCode.internalServerError, 'Upstream failure')
  })
  app.get('/unexpected', () => {
    throw new Error('secret database password')
  })

  return app
}

describe('error-response', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('serializes AppError instances with their mapped HTTP status', async () => {
    const app = createTestApp()
    const response = await app.request('/app-error')

    expect(response.status).toBe(409)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'Order already exists',
      },
    })
    expect(mockLogger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ errorCode: 'CONFLICT', status: 409 }),
      'request failed',
    )
  })

  it('logs 500 AppError instances at error level', async () => {
    const app = createTestApp()
    const response = await app.request('/server-app-error')

    expect(response.status).toBe(500)
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({ errorCode: 'INTERNAL_SERVER_ERROR', status: 500 }),
      'request failed',
    )
  })

  it.each([
    [400, 'BAD_REQUEST', 'Invalid request'],
    [401, 'UNAUTHORIZED', 'Unauthorized'],
    [403, 'FORBIDDEN', 'Forbidden'],
    [404, 'NOT_FOUND', 'Not found'],
    [405, 'METHOD_NOT_ALLOWED', 'Method not allowed'],
    [409, 'CONFLICT', 'Conflict'],
    [422, 'UNPROCESSABLE_ENTITY', 'Unprocessable entity'],
    [429, 'TOO_MANY_REQUESTS', 'Too many requests'],
    [503, 'SERVICE_UNAVAILABLE', 'Service unavailable'],
  ] as const)('maps HTTPException %i to %s', async (status, code, message) => {
    const app = createTestApp()
    app.get('/http-error', () => {
      throw new HTTPException(status, { message: 'Internal details' })
    })

    const response = await app.request('/http-error')

    expect(response.status).toBe(status)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: { code, message },
    })
  })

  it('redacts unexpected errors to a safe 500 response and logs the original error', async () => {
    const app = createTestApp()
    const response = await app.request('/unexpected')

    expect(response.status).toBe(500)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
      },
    })
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        errorCode: 'INTERNAL_SERVER_ERROR',
        status: 500,
        err: expect.any(Error),
      }),
      'request failed',
    )
  })

  it('returns the standard 404 JSON body for unmatched routes', async () => {
    const app = createTestApp()
    const response = await app.request('/missing')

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
