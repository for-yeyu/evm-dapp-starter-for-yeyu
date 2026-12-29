'use client'

import type { ComponentProps, FC } from 'react'
import { switchChain } from '@wagmi/core'
import { ChevronDownIcon } from 'lucide-react'
import { chainConfig } from '@/shared/config/chains'
import { cn } from '@/shared/lib/utils/cn'
import { wagmiConfig } from '@/shared/lib/web3/wagmi'
import { Button } from '@/shared/ui/shadcn/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/shadcn/dropdown-menu'
import { useEvmStore } from '../store/evm-store'

export const SwitchChain: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  const chainId = useEvmStore((state) => state.chainId)
  const connectorChainId = useEvmStore((state) => state.connectorChainId)
  const isWrongNetwork = connectorChainId != null && connectorChainId !== chainId

  return (
    <div className={cn('inline-flex', className)} {...props}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant={isWrongNetwork ? 'destructive' : 'outline'} />}
        >
          <span>{isWrongNetwork ? 'Wrong network' : chainConfig.chains[chainId].name}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground transition-transform duration-150 in-aria-expanded:rotate-180" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={String(chainId)}>
            {chainConfig.supportedChainIds.map((supportedId) => (
              <DropdownMenuRadioItem
                key={supportedId}
                value={String(supportedId)}
                onClick={() => switchChain(wagmiConfig, { chainId: supportedId })}
              >
                {chainConfig.chains[supportedId].name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
