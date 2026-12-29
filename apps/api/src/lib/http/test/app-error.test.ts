import { describe, expect, it } from 'vite-plus/test'
import { AppError } from '../app-error.ts'
import { errorCode } from '../error-code.ts'

describe('AppError', () => {
  it('derives the HTTP status from each error code', () => {
    expect(new AppError(errorCode.badRequest, 'Bad request').status).toBe(400)
    expect(new AppError(errorCode.validationError, 'Invalid input').status).toBe(400)
    expect(new AppError(errorCode.unauthorized, 'Invalid token').status).toBe(401)
    expect(new AppError(errorCode.forbidden, 'Access denied').status).toBe(403)
    expect(new AppError(errorCode.notFound, 'Missing item').status).toBe(404)
    expect(new AppError(errorCode.methodNotAllowed, 'Invalid method').status).toBe(405)
    expect(new AppError(errorCode.conflict, 'Duplicate record').status).toBe(409)
    expect(new AppError(errorCode.unprocessableEntity, 'Invalid order').status).toBe(422)
    expect(new AppError(errorCode.tooManyRequests, 'Rate limited').status).toBe(429)
    expect(new AppError(errorCode.internalServerError, 'Failure').status).toBe(500)
    expect(new AppError(errorCode.serviceUnavailable, 'Shutting down').status).toBe(503)
  })

  it('preserves structured validation details', () => {
    const details = [{ path: 'address', message: 'Invalid EVM address' }]
    const error = new AppError(errorCode.validationError, 'Invalid request', { details })

    expect(error.details).toEqual(details)
  })
})
