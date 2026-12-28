import { readEnvironment } from '../env.ts'

export const readApiEnv = () => {
  const env = readEnvironment()

  return {
    NEXT_PUBLIC_ENVIRONMENT: env.NEXT_PUBLIC_ENVIRONMENT,
    API_PORT: env.API_PORT,
  }
}
