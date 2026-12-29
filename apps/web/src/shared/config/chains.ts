import type { Chain } from 'viem'
import type { Environment } from './environment'
import { mainnet, sepolia } from 'viem/chains'
import { environmentConfig } from './environment'

export enum ChainId {
  Mainnet = 1,
  Sepolia = 11155111,
}

const supportedChainIdsByEnvironment: Record<Environment, readonly [ChainId, ...ChainId[]]> = {
  production: [ChainId.Mainnet],
  development: [ChainId.Sepolia],
}

const chains = {
  [ChainId.Mainnet]: mainnet,
  [ChainId.Sepolia]: sepolia,
} satisfies Record<ChainId, Chain>

const rpcUrls = {
  [ChainId.Mainnet]: ['https://ethereum-rpc.publicnode.com', ...mainnet.rpcUrls.default.http],
  [ChainId.Sepolia]: [
    'https://ethereum-sepolia-rpc.publicnode.com',
    ...sepolia.rpcUrls.default.http,
  ],
} satisfies Record<ChainId, readonly [string, ...string[]]>

const supportedChainIds = supportedChainIdsByEnvironment[environmentConfig.environment]
const supportedChains: readonly [Chain, ...Chain[]] = [
  chains[supportedChainIds[0]],
  ...supportedChainIds.slice(1).map((id) => chains[id]),
]

export const chainConfig = {
  supportedChainIds,
  supportedChains,
  chains,
  rpcUrls,
}

export type SupportedChainId = (typeof chainConfig.supportedChainIds)[number]
