import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { AppEnv } from './request-context.ts'
import { HTTPException } from 'hono/http-exception'
import { logger } from '../logger/logger.ts'
import { AppError, type ErrorDetail } from './app-error.ts'
import { type ErrorCode, errorCode } from './error-code.ts'

const createErrorResponseBody = (code: ErrorCode, message: string, details?: ErrorDetail[]) => ({
  success: false as const,
  error: {
    code,
    message,
    ...(details ? { details } : {}),
  },
})

const errorResponse = (
  context: Context<AppEnv>,
  error: {
    code: ErrorCode
    message: string
    status: ContentfulStatusCode
    details?: ErrorDetail[]
  },
) => context.json(createErrorResponseBody(error.code, error.message, error.details), error.status)

const logError = (
  context: Context<AppEnv>,
  error: {
    code: ErrorCode
    status: ContentfulStatusCode
    errorMessage?: string
    err?: Error
  },
) => {
  const requestLogger = context.get('logger') ?? logger
  const data = {
    errorCode: error.code,
    status: error.status,
    ...(error.errorMessage ? { errorMessage: error.errorMessage } : {}),
    ...(error.err ? { err: error.err } : {}),
  }

  if (error.status >= 500) {
    requestLogger.error(data, 'request failed')
    return
  }

  requestLogger.warn(data, 'request failed')
}

const publicHttpErrors: Partial<Record<number, { code: ErrorCode; message: string }>> = {
  400: { code: errorCode.badRequest, message: 'Invalid request' },
  401: { code: errorCode.unauthorized, message: 'Unauthorized' },
  403: { code: errorCode.forbidden, message: 'Forbidden' },
  404: { code: errorCode.notFound, message: 'Not found' },
  405: { code: errorCode.methodNotAllowed, message: 'Method not allowed' },
  409: { code: errorCode.conflict, message: 'Conflict' },
  422: { code: errorCode.unprocessableEntity, message: 'Unprocessable entity' },
  429: { code: errorCode.tooManyRequests, message: 'Too many requests' },
  503: { code: errorCode.serviceUnavailable, message: 'Service unavailable' },
}

export const handleError = (error: Error, context: Context<AppEnv>) => {
  if (error instanceof AppError) {
    logError(context, {
      code: error.code,
      status: error.status,
      errorMessage: error.message,
    })

    return errorResponse(context, error)
  }

  if (error instanceof HTTPException) {
    const mapped = publicHttpErrors[error.status]
    if (mapped) {
      logError(context, {
        code: mapped.code,
        status: error.status,
        errorMessage: error.message,
      })

      return errorResponse(context, { ...mapped, status: error.status })
    }
  }

  logError(context, {
    code: errorCode.internalServerError,
    status: 500,
    err: error,
  })

  return errorResponse(context, {
    code: errorCode.internalServerError,
    message: 'Internal server error',
    status: 500,
  })
}

export const handleNotFound = (context: Context<AppEnv>) =>
  errorResponse(context, {
    code: errorCode.notFound,
    message: 'Not found',
    status: 404,
  })
