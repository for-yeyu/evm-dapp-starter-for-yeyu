export const errorCode = {
  badRequest: 'BAD_REQUEST',
  notFound: 'NOT_FOUND',
  internalServerError: 'INTERNAL_SERVER_ERROR',
} as const

export type ErrorCode = (typeof errorCode)[keyof typeof errorCode]
