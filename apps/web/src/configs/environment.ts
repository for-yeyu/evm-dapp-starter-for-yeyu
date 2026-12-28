import type { Environment } from 'config/web/client'
import { webConfig } from 'config/web/client'

export type { Environment }

export const environmentConfig = {
  environment: webConfig.environment,
}
