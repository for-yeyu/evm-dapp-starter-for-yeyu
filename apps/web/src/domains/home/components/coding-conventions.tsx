import type { FC } from 'react'
import { ShieldCheck } from 'lucide-react'

const conventionGroups = [
  {
    title: 'Code & Module Style',
    items: [
      'Import concrete files directly; never add index.ts barrel exports or empty template folders.',
      'Use lower camelCase for constants, keep local-only types inline, and split page sections into focused kebab-case components.',
      'Use Zustand for shared client stores; reserve React Context for third-party providers.',
    ],
  },
  {
    title: 'Environment & Configuration',
    items: [
      'Load .env* files exclusively from the monorepo root via dotenvx (no workspace .env files).',
      'Read process.env only in packages/config/src/env.ts (enforced by Oxlint no-restricted-properties).',
      'Maintain static chain definitions and multi-endpoint fallback RPC URLs in shared/config/chains.ts.',
    ],
  },
  {
    title: 'Unified Error & Transport Contract',
    items: [
      'Do not mask failures with local try/catch fallbacks in feature code; report errors through QueryCache, MutationCache, and errorStore.',
      'Both Hono and Next.js withResponse emit { success: false, error: { code, message, details? } }, parsed into ApiRequestError.',
      'Keep chain simulation, transaction submission, and receipt tracking in separate focused web3 hooks.',
    ],
  },
  {
    title: 'Testing & Quality Gates',
    items: [
      'Place Vitest unit tests in colocated test/<name>.test.ts directories beside pure functions, stores, configs, and API handlers.',
      'Lefthook runs workspace type checks and staged vp check --fix; Commitlint validates emoji conventional commits.',
      'GitHub Actions CI enforces production builds, formatting, Oxlint + tsrs checks, Knip, Vitest, and React Doctor.',
    ],
  },
] as const

export const CodingConventions: FC = () => {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-4 text-muted-foreground" />
        <h2 className="text-lg font-semibold tracking-tight">Project Conventions</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {conventionGroups.map((group) => (
          <div
            key={group.title}
            className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5"
          >
            <h3 className="text-sm font-semibold text-card-foreground">{group.title}</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              {group.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/70" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
