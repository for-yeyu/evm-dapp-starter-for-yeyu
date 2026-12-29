'use client'

import type { FC, ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useEffect } from 'react'
import { WagmiProvider } from 'wagmi'
import { initializeEvmStore } from '@/domains/wallet/store/init-evm-store'
import { RainbowKitProvider } from '@/domains/wallet/components/rainbow-kit-provider'
import { queryClient } from '@/shared/lib/http/react-query'
import { wagmiConfig } from '@/shared/lib/web3/wagmi'
import { Toaster } from '@/shared/ui/shadcn/sonner'
import { ErrorHandler } from '@/shared/ui/providers/error-handler'

export const AppProviders: FC<{ children: ReactNode }> = ({ children }) => {
  useEffect(() => initializeEvmStore(), [])

  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools />
      <WagmiProvider config={wagmiConfig}>
        <RainbowKitProvider>
          <Toaster />
          <ErrorHandler />
          {children}
        </RainbowKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  )
}
