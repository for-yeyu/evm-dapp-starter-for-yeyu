import type { Env, MiddlewareHandler, ValidationTargets } from 'hono'
import type { z } from 'zod'
import { validator } from 'hono/validator'
import { AppError } from './app-error.ts'
import { errorCode } from './error-code.ts'

const formatPath = (path: readonly PropertyKey[], target: keyof ValidationTargets) =>
  path.length > 0 ? path.map(String).join('.') : String(target)

export const zValidator = <
  Schema extends z.ZodType,
  Target extends keyof ValidationTargets,
  E extends Env = Env,
  P extends string = string,
>(
  target: Target,
  schema: Schema,
) =>
  validator(target, (value) => {
    const result = schema.safeParse(value)

    if (!result.success) {
      throw new AppError(errorCode.validationError, 'Invalid request', {
        details: result.error.issues.map((issue) => ({
          path: formatPath(issue.path, target),
          message: issue.message,
        })),
      })
    }

    return result.data
  }) as unknown as MiddlewareHandler<
    E,
    P,
    {
      in: { [K in Target]: z.input<Schema> }
      out: { [K in Target]: z.output<Schema> }
    }
  >
