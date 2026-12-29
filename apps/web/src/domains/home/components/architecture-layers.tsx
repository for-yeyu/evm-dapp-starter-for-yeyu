import type { FC } from 'react'
import { GitBranch, Layers } from 'lucide-react'

const webLayers = [
  {
    path: 'src/app',
    role: 'Thin route entries, metadata, root layout, and framework error boundaries.',
  },
  {
    path: 'src/widgets',
    role: 'Cross-domain composite layout blocks such as Header, Sidebar, and Footer.',
  },
  {
    path: 'src/domains',
    role: 'Self-contained business capabilities colocating components, hooks, api, store, types, abis, and utils.',
  },
  {
    path: 'src/shared',
    role: 'Domain-agnostic runtime handlers, shadcn primitives, runtime config, HTTP/wagmi clients, errors, and styles.',
  },
] as const

const dataFlows = [
  {
    label: 'HTTP Flow',
    chain:
      'components -> hooks (React Query) -> api (apiRequest / httpRequest) -> /api or external',
  },
  {
    label: 'Chain Flow',
    chain: 'components -> focused hooks (simulate / write / receipt) -> wagmi & viem RPC',
  },
] as const

export const ArchitectureLayers: FC = () => {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold tracking-tight">Web Architecture & Data Flow</h2>
        </div>
        <span className="rounded-md border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs text-muted-foreground">
          app -&gt; widgets -&gt; domains -&gt; shared
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {webLayers.map((layer) => (
          <div key={layer.path} className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="font-mono text-sm font-semibold text-card-foreground">{layer.path}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{layer.role}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <GitBranch className="size-3.5" />
          <span>Domain Boundary Rules</span>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {dataFlows.map((flow) => (
            <div
              key={flow.label}
              className="rounded-lg border border-border/80 bg-background px-3 py-2.5"
            >
              <div className="text-xs font-semibold text-foreground">{flow.label}</div>
              <div className="mt-1 font-mono text-[11px] leading-relaxed text-muted-foreground">
                {flow.chain}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
