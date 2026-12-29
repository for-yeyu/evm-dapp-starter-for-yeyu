import type { FC } from 'react'
import { Boxes } from 'lucide-react'

const workspaces = [
  {
    name: '@repo/web',
    entry: 'src/app/layout.tsx · src/app/(home)/page.tsx',
    summary:
      'Next.js App Router frontend with React UI, RainbowKit wallet connection, wagmi/viem hooks, and domain-colocated modules.',
  },
  {
    name: '@repo/api',
    entry: 'src/server.ts · src/app.ts',
    summary:
      'Standalone Hono HTTP service under /api with Pino structured logs, Zod validation, and graceful shutdown. Can stay dormant or be removed for pure-frontend apps.',
  },
  {
    name: '@repo/config',
    entry: '@repo/config/web/client · @repo/config/web/server · @repo/config/api/server',
    summary:
      'Centralized environment boundary where src/env.ts is the sole process.env reader, backed by startup Zod validation and browser-safe public exports.',
  },
] as const

export const WorkspaceOverview: FC = () => {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Boxes className="size-4 text-muted-foreground" />
        <h2 className="text-lg font-semibold tracking-tight">Workspaces</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {workspaces.map((workspace) => (
          <article
            key={workspace.name}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-xs"
          >
            <div className="space-y-2">
              <h3 className="font-mono text-sm font-semibold text-card-foreground">
                {workspace.name}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{workspace.summary}</p>
            </div>
            <p className="mt-4 border-t border-border/70 pt-2.5 font-mono text-[11px] text-muted-foreground">
              {workspace.entry}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
