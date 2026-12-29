import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { BaseError } from '../errors/base'

export function withResponse<Args extends unknown[] = unknown[]>(
  handler: (request: NextRequest, ...args: Args) => unknown,
) {
  return async (request: NextRequest, ...args: Args) => {
    try {
      const result = await handler(request, ...args)

      return NextResponse.json(result, { status: 200 })
    } catch (error) {
      if (error instanceof BaseError && !error.needFix) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: error.name,
              message: error.message,
              ...(error.publicData !== null ? { details: error.publicData } : {}),
            },
          },
          { status: 400 },
        )
      }

      console.error(error)

      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error',
          },
        },
        { status: 500 },
      )
    }
  }
}
