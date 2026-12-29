import type { FC } from 'react'
import { Terminal } from 'lucide-react'
import { appConfig } from '@/shared/config/app'
import { chainConfig } from '@/shared/config/chains'

const techStack = [
  'Next.js 16',
  'React 19 Compiler',
  'RainbowKit + wagmi v3 + viem',
  'Hono 5',
  'Tailwind CSS v4',
  'Vite Plus + Turborepo',
] as const

export const HomeHero: FC = () => {
  const activeNetworks = chainConfig.supportedChains.map((chain) => chain.name).join(', ')

  return (
    <section className="grid gap-6 border-b border-border pb-10 lg:grid-cols-[1.35fr_1fr] lg:items-center">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-xs text-muted-foreground">
          <span>Full-Stack EVM Monorepo Starter</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{appConfig.appName}</h1>

        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Domain-colocated Next.js Web application with wallet connection, network switching and
          multi-endpoint RPC failover, paired with a standalone Hono HTTP API and shared workspace
          configuration.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {techStack.map((item) => (
            <span
              key={item}
              className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs text-card-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Terminal className="size-3.5" />
            <span>Quick Start</span>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">Node 24 · pnpm 12</span>
        </div>

        <pre className="overflow-x-auto rounded-lg bg-muted/70 p-3 font-mono text-xs leading-relaxed text-foreground">
          <code>{`pnpm install --frozen-lockfile\npnpm run dev`}</code>
        </pre>

        <dl className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
            <dt className="text-muted-foreground">Web / API Dev</dt>
            <dd className="mt-0.5 font-mono font-medium">:2233 / :2222</dd>
          </div>
          <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
            <dt className="text-muted-foreground">Active Network</dt>
            <dd className="mt-0.5 truncate font-mono font-medium">{activeNetworks}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
