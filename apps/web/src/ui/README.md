# Web UI

The [root layout](../app/layout.tsx) mounts the shared providers and header around
the active page. [HomePage](app/%28home%29/index.tsx) is the UI entry for `/`.

## Page composition

The directories under `ui/app` mirror the [App Router](../app/README.md). Each
route's `index.tsx` composes its sections. Keep page-specific components beside that
entry in kebab-case files. Shared layout components live under `app/layout`.

## Wallet controls

[Header](app/layout/header/index.tsx) displays the application name and two controls.

| Component                                         | Data and actions                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [Connect](app/layout/header/connect.tsx)          | Opens RainbowKit's connection modal, displays the connected address and calls wagmi's `disconnect`           |
| [SwitchChain](app/layout/header/switch-chain.tsx) | Lists supported chains, compares the connector chain with the selected chain and calls wagmi's `switchChain` |

Both controls read [wallet state](../lib/common/web3/evm-store.ts) with `useEvmStore`.
[AccountIcon](components/shared/account-icon/index.tsx) renders the wallet avatar
for the header and RainbowKit.

## Providers and feedback

[Providers](components/providers/index.tsx) mounts the shared QueryClient, React Query
Devtools, WagmiProvider and [RainbowKitProvider](components/providers/rainbow-kit-provider.tsx).
It starts the wallet subscriptions on mount and releases them on unmount.

[ErrorHandler](components/providers/error-handler.tsx) subscribes to the global error
store. The [Sonner toaster](shadcn/sonner.tsx) displays notifications. See
[error handling](../lib/README.md#error-handling) for how failures reach the UI.

## Shared components

- `components/shared` holds reusable application components. `components/modal` is
  reserved for application dialogs.
- `shadcn` contains the [button](shadcn/button.tsx), [dropdown menu](shadcn/dropdown-menu.tsx)
  and toaster. [components.json](../../components.json) defines the generator paths.
  Keep application-specific composition outside generated components and their
  [class name helper](../lib/utils/shadcn/index.ts).
