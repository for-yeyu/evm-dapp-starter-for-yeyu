# Shared Foundation (`apps/web/src/shared`)

`src/shared` contains domain-agnostic UI primitives, global framework providers, typed
runtime configuration, core infrastructure, and global stylesheets reused across the Web
application.

| Directory                  | Responsibility                                                           |
| -------------------------- | ------------------------------------------------------------------------ |
| [ui](ui/README.md)         | Global providers, generated `shadcn/ui` primitives, and shared SVGs      |
| [config](config/README.md) | Public app identity, active environment, API base URL, and EVM chains    |
| [lib](lib/README.md)       | HTTP transport, React Query client, wagmi client, error store, and utils |
| [styles](styles/README.md) | Tailwind CSS v4 entry, shadcn theme variables, and Next.js font setup    |

## Boundary rules

1. Promote code to `src/shared` only when it is genuinely domain-agnostic; keep single-domain components, hooks, types, ABIs, and helpers inside [src/domains](../domains/README.md).
2. `src/shared/{config,lib,styles}` and `src/shared/ui/shadcn` must **never** import from `src/domains/**` or `src/widgets/**`.
3. Cross-domain composite layout blocks (such as `Header` or `Sidebar`) belong in [src/widgets](../widgets/README.md), not `src/shared`.
4. Import concrete file paths directly; never create `index.ts` barrel exports.
