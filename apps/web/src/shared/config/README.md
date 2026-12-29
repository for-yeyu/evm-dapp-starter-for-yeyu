# Web configuration

[Next.js configuration](../../../next.config.ts) imports `config/web/server` to validate
Web settings. The modules here read public values from `config/web/client` and expose
them to domains and shared infrastructure.

| Module                           | Export                                       | Consumers                                                                                                     |
| -------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [app.ts](app.ts)                 | `appConfig`                                  | The root layout and header use the app name. RainbowKit connectors use the name and WalletConnect project ID. |
| [api.ts](api.ts)                 | `apiConfig`                                  | [apiRequest](../lib/http/ky.ts) uses the optional `apiBaseUrl` when resolving `/api` endpoints.               |
| [environment.ts](environment.ts) | `environmentConfig`, `Environment`           | Chain configuration selects the network set using `NEXT_PUBLIC_ENVIRONMENT`.                                  |
| [chains.ts](chains.ts)           | `chainConfig`, `ChainId`, `SupportedChainId` | wagmi, the wallet store and the network selector share chain metadata and ordering.                           |

## Network selection

| Environment   | First chain        | Second chain              |
| ------------- | ------------------ | ------------------------- |
| `development` | Sepolia (11155111) | Arbitrum Sepolia (421614) |
| `production`  | Ethereum (1)       | Arbitrum One (42161)      |

The [wallet EVM store](../../domains/wallet/store/evm-store.ts) initializes the selected
chain from the first supported ID. It keeps the connector's chain ID separately so the
header can identify a network mismatch.

The [config package](../../../../../packages/config/README.md) owns the environment
reader and validation schemas. The [Web client entry](../../../../../packages/config/src/web/client.ts)
defines the application name.
