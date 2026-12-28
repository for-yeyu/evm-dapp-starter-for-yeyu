import type { Logger } from '../logger/logger.ts'

export type AppEnv = {
  Variables: {
    logger: Logger
    requestId: string
  }
}
