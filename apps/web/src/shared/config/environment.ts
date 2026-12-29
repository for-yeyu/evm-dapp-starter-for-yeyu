import type { Environment } from '@repo/config/web/client'
import { webConfig } from '@repo/config/web/client'

export type { Environment }

export const environmentConfig = {
  environment: webConfig.environment,
}
