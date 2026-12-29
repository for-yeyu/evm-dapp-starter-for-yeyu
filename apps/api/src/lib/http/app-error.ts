import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { type ErrorCode, errorCode } from './error-code.ts'

export type ErrorDetail = {
  path: string
  message: string
}

const errorStatusByCode = {
  [errorCode.badRequest]: 400,
  [errorCode.validationError]: 400,
  [errorCode.unauthorized]: 401,
  [errorCode.forbidden]: 403,
  [errorCode.notFound]: 404,
  [errorCode.methodNotAllowed]: 405,
  [errorCode.conflict]: 409,
  [errorCode.unprocessableEntity]: 422,
  [errorCode.tooManyRequests]: 429,
  [errorCode.internalServerError]: 500,
  [errorCode.serviceUnavailable]: 503,
} as const satisfies Record<ErrorCode, ContentfulStatusCode>

export class AppError extends Error {
  readonly code: ErrorCode
  readonly status: ContentfulStatusCode
  readonly details?: ErrorDetail[]

  constructor(code: ErrorCode, message: string, options: { details?: ErrorDetail[] } = {}) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.status = errorStatusByCode[code]
    this.details = options.details
  }
}
