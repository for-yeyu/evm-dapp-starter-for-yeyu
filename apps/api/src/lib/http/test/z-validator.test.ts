import type { Logger } from '../../logger/logger.ts'
import type { AppEnv } from '../request-context.ts'
import { Hono } from 'hono'
import { describe, expect, it, vi } from 'vite-plus/test'
import { z } from 'zod'
import { handleError } from '../error-response.ts'
import { zValidator } from '../z-validator.ts'

const silentLogger = {
  warn: vi.fn(),
  error: vi.fn(),
} as unknown as Logger

const orderBodySchema = z.object({
  address: z
    .string()
    .regex(/^0x[0-9a-fA-F]{40}$/, 'Invalid EVM address')
    .transform((value) => value.toLowerCase()),
})

const orderUpdateSchema = z
  .object({
    note: z.string().trim().min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1),
})

const createTestApp = () => {
  const app = new Hono<AppEnv>()

  app.onError(handleError)
  app.use('*', async (context, next) => {
    context.set('logger', silentLogger)
    await next()
  })

  app.get('/orders', zValidator('query', pageQuerySchema), (context) => {
    const query = context.req.valid('query')
    return context.json({ data: query })
  })
  app.post('/orders', zValidator('json', orderBodySchema), (context) => {
    const body = context.req.valid('json')
    return context.json({ data: body }, 201)
  })
  app.patch('/orders', zValidator('json', orderUpdateSchema), (context) => {
    return context.json({ data: context.req.valid('json') })
  })

  return app
}

describe('zValidator', () => {
  it('validates and transforms Zod schemas across json and query targets', async () => {
    const app = createTestApp()

    const postResponse = await app.request('/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        address: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B',
      }),
    })

    expect(postResponse.status).toBe(201)
    await expect(postResponse.json()).resolves.toEqual({
      data: {
        address: '0xab5801a7d398351b8be11c439e05c5b3259aec9b',
      },
    })

    const getResponse = await app.request('/orders?page=2')
    expect(getResponse.status).toBe(200)
    await expect(getResponse.json()).resolves.toEqual({
      data: { page: 2 },
    })
  })

  it('throws VALIDATION_ERROR with formatted field paths when Zod validation fails', async () => {
    const app = createTestApp()
    const response = await app.request('/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ address: 'bad-address' }),
    })

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        details: [{ path: 'address', message: 'Invalid EVM address' }],
      },
    })
  })

  it('uses the validation target name when a Zod refine issue path is empty', async () => {
    const app = createTestApp()
    const response = await app.request('/orders', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    })

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        details: [{ path: 'json', message: 'At least one field is required' }],
      },
    })
  })

  it('returns BAD_REQUEST when JSON request body is malformed', async () => {
    const app = createTestApp()
    const response = await app.request('/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    })

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'BAD_REQUEST',
        message: 'Invalid request',
      },
    })
  })
})
