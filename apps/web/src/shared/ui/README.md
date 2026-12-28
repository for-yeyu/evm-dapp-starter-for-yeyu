# Shared UI

The [root layout](../../app/layout.tsx) mounts the shared providers around the
[Header widget](../../widgets/header/header.tsx) and active route.

## Providers and feedback

[Providers](providers/providers.tsx) mounts the shared `QueryClient`, React Query
Devtools, `WagmiProvider` and [RainbowKitProvider](providers/rainbow-kit-provider.tsx).
It starts the wallet store subscriptions on mount and releases them on unmount.

[ErrorHandler](providers/error-handler.tsx) subscribes to the global error store. The
[Sonner toaster](shadcn/sonner.tsx) displays notifications. See
[error handling](../lib/README.md#error-handling) for how failures reach the UI.

## Primitives

- `shadcn/` contains generated primitives ([button](shadcn/button.tsx),
  [dropdown-menu](shadcn/dropdown-menu.tsx) and [sonner](shadcn/sonner.tsx)).
  [components.json](../../../components.json) defines generator paths. Keep custom
  composition outside generated primitives and their [cn helper](../lib/utils/cn.ts).
- Cross-domain layout blocks (such as `Header`, `Sidebar` or `Footer`) live in
  [src/widgets](../../widgets/README.md) rather than `shared/ui`.
