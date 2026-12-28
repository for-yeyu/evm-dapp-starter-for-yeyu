# Shared Foundation

`apps/web/src/shared` holds cross-domain UI primitives, global providers, runtime
configuration, infrastructure and global stylesheets.

| Directory                  | Responsibility                                                     |
| -------------------------- | ------------------------------------------------------------------ |
| [ui](ui/README.md)         | Global providers and shadcn UI primitives                          |
| [config](config/README.md) | Validated app metadata, environment and supported EVM chains       |
| [lib](lib/README.md)       | HTTP transport, React Query client, wagmi config, errors and utils |
| [styles](styles/README.md) | Tailwind v4 entry, shadcn theme variables and Next.js Google fonts |

Lower-level modules under `config/`, `lib/`, `styles/` and `ui/shadcn/` must remain
domain-agnostic and never import from `src/domains/**` or `src/widgets/**`. Cross-domain
layout blocks such as `Header` belong in [src/widgets](../widgets/README.md).
