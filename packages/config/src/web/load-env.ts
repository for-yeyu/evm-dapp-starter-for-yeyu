import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { readEnvironment } from '../env.ts'

export const loadWorkspaceEnv = () => {
  const nodeEnvironment = readEnvironment().NODE_ENV

  if (nodeEnvironment !== 'development' && nodeEnvironment !== 'production') {
    throw new Error(`Unsupported NODE_ENV: ${nodeEnvironment ?? 'undefined'}`)
  }

  const root = resolve(process.cwd(), '../../')
  const localEnvPath = resolve(root, `.env.${nodeEnvironment}.local`)
  const envPath = resolve(root, `.env.${nodeEnvironment}`)

  if (existsSync(localEnvPath)) {
    process.loadEnvFile(localEnvPath)
  }

  process.loadEnvFile(envPath)
}
