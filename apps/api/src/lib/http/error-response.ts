import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { HTTPException } from 'hono/http-exception'
import { AppError, type ErrorDetail } from './app-error.ts'
import { type ErrorCode, errorCode } from './error-code.ts'

type ErrorResponseBody = {
  success: false
  error: {
    code: ErrorCode
    message: string
    details?: ErrorDetail[]
  }
}

const createErrorResponseBody = (
  code: ErrorCode,
  message: string,
  details?: ErrorDetail[],
): ErrorResponseBody => ({
  success: false,
  error: {
    code,
    message,
    ...(details ? { details } : {}),
  },
})

const errorResponse = (
  context: Context,
  error: {
    code: ErrorCode
    message: string
    status: ContentfulStatusCode
    details?: ErrorDetail[]
  },
) => context.json(createErrorResponseBody(error.code, error.message, error.details), error.status)

export const handleError = (error: Error, context: Context) => {
  if (error instanceof AppError) {
    return errorResponse(context, error)
  }

  if (error instanceof HTTPException && error.status === 400) {
    return errorResponse(context, {
      code: errorCode.badRequest,
      message: 'Invalid request',
      status: 400,
    })
  }

  console.error(error)

  return errorResponse(context, {
    code: errorCode.internalServerError,
    message: 'Internal server error',
    status: 500,
  })
}

export const handleNotFound = (context: Context) =>
  errorResponse(context, {
    code: errorCode.notFound,
    message: 'Not found',
    status: 404,
  })
