import type { NextConfig } from 'next'
import '@repo/config/web/server'

const config: NextConfig = {
  reactCompiler: true,
  experimental: {
    turbopackRustReactCompiler: true,
    optimizePackageImports: ['lucide-react'],
  },
  typedRoutes: true,
  transpilePackages: ['@repo/config'],
}

export default config
