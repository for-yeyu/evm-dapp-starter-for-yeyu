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
  app.get('/http-400', () => {
    throw new HTTPException(400, { message: 'Malformed JSON' })
  })
  app.get('/http-401', () => {
    throw new HTTPException(401, { message: 'Missing bearer token' })
  })
  app.get('/http-403', () => {
    throw new HTTPException(403, { message: 'Forbidden origin' })
  })
  app.get('/http-429', () => {
    throw new HTTPException(429, { message: 'Slow down' })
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

  it('maps client HTTPException statuses to standard public error codes', async () => {
    const app = createTestApp()

    const badRequest = await app.request('/http-400')
    expect(badRequest.status).toBe(400)
    await expect(badRequest.json()).resolves.toEqual({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Invalid request' },
    })

    const unauthorized = await app.request('/http-401')
    expect(unauthorized.status).toBe(401)
    await expect(unauthorized.json()).resolves.toEqual({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Unauthorized' },
    })

    const forbidden = await app.request('/http-403')
    expect(forbidden.status).toBe(403)
    await expect(forbidden.json()).resolves.toEqual({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Forbidden' },
    })

    const rateLimited = await app.request('/http-429')
    expect(rateLimited.status).toBe(429)
    await expect(rateLimited.json()).resolves.toEqual({
      success: false,
      error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests' },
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
