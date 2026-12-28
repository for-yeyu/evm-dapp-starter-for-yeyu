'use client'

import type { ComponentProps, FC } from 'react'
import { switchChain } from '@wagmi/core'
import { chainConfig } from '@/shared/config/chains'
import { cn } from '@/shared/lib/utils/cn'
import { wagmiConfig } from '@/shared/lib/web3/wagmi'
import { Button } from '@/shared/ui/shadcn/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/shadcn/dropdown-menu'
import { useEvmStore } from '../store/evm-store'

export const SwitchChain: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  const chainId = useEvmStore((state) => state.chainId)

  const connectorChainId = useEvmStore((state) => state.connectorChainId)
  const isWrongNetwork = connectorChainId != null && connectorChainId !== chainId

  return (
    <div className={cn('inline-block', className)} {...props}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant={isWrongNetwork ? 'destructive' : 'outline'} />}
        >
          {isWrongNetwork ? 'Wrong network' : chainConfig.chains[chainId].name}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {chainConfig.supportedChainIds.map((chainId) => (
            <DropdownMenuItem key={chainId} onClick={() => switchChain(wagmiConfig, { chainId })}>
              {chainConfig.chains[chainId].name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
