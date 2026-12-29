import { describe, expect, it } from 'vite-plus/test'
import { ApiRequestError, HttpRequestError, TimeoutError } from '../request'

describe('TimeoutError', () => {
  it('uses the default message', () => {
    const error = new TimeoutError()

    expect(error.name).toBe('TimeoutError')
    expect(error.message).toBe('Request timeout.')
  })
})

describe('HttpRequestError', () => {
  it('uses the default message without a status', () => {
    const error = new HttpRequestError(undefined)

    expect(error.message).toBe('HTTP request failed.')
    expect(error.status).toBeNull()
    expect(error.requestId).toBeNull()
    expect(error.json).toBeUndefined()
  })

  it('includes status and JSON response data', () => {
    const json = { message: 'Bad request' }
    const error = new HttpRequestError(undefined, {
      data: { status: 400, json, requestId: 'http-123' },
    })

    expect(error.message).toBe('HTTP request failed with status 400.')
    expect(error.status).toBe(400)
    expect(error.requestId).toBe('http-123')
    expect(error.json).toEqual(json)
  })
})

describe('ApiRequestError', () => {
  it('stores the API response error code and details', () => {
    const error = new ApiRequestError(undefined, {
      data: {
        status: 422,
        requestId: 'api-123',
        code: 'VALIDATION_ERROR',
        details: { field: 'name' },
      },
    })

    expect(error.message).toBe('API request failed.')
    expect(error.status).toBe(422)
    expect(error.requestId).toBe('api-123')
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.details).toEqual({ field: 'name' })
  })

  it('defaults details to null when omitted', () => {
    const error = new ApiRequestError(undefined, {
      data: {
        status: 404,
        code: 'NOT_FOUND',
      },
    })

    expect(error.details).toBeNull()
  })
})
