import type { NextConfig } from 'next'
import 'config/web/server'

const config: NextConfig = {
  reactCompiler: true,
  experimental: {
    turbopackRustReactCompiler: true,
    optimizePackageImports: ['lucide-react'],
  },
  typedRoutes: true,
  transpilePackages: ['config'],
}

export default config
