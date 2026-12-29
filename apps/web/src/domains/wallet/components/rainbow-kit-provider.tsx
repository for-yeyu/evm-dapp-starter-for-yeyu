'use client'

import type { FC, ReactNode } from 'react'
import { RainbowKitProvider as Provider } from '@rainbow-me/rainbowkit'
import { getAddress } from 'viem'
import { useWalletNetwork } from '../hooks/use-wallet-network'
import { AccountIcon } from './account-icon'

export const RainbowKitProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { chainId } = useWalletNetwork()

  return (
    <Provider
      avatar={({ address }) => (
        <AccountIcon className="size-[var(--size)]" account={getAddress(address)} />
      )}
      locale="en"
      initialChain={chainId}
    >
      {children}
    </Provider>
  )
}
