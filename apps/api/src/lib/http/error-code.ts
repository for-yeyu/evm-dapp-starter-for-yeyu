export const errorCode = {
  badRequest: 'BAD_REQUEST',
  validationError: 'VALIDATION_ERROR',
  unauthorized: 'UNAUTHORIZED',
  forbidden: 'FORBIDDEN',
  notFound: 'NOT_FOUND',
  conflict: 'CONFLICT',
  tooManyRequests: 'TOO_MANY_REQUESTS',
  internalServerError: 'INTERNAL_SERVER_ERROR',
} as const

export type ErrorCode = (typeof errorCode)[keyof typeof errorCode]
