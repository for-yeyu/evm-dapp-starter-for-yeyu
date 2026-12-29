'use client'

import type { ComponentProps, FC } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { chainConfig } from '@/shared/config/chains'
import { cn } from '@/shared/lib/utils/cn'
import { Button } from '@/shared/ui/shadcn/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/shadcn/dropdown-menu'
import { useWalletNetwork } from '../hooks/use-wallet-network'
import { useWalletSwitchChain } from '../hooks/use-wallet-switch-chain'

export const SwitchChain: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  const { chainId, isWrongNetwork } = useWalletNetwork()
  const { switchChain, isPending } = useWalletSwitchChain()

  return (
    <div className={cn('inline-flex', className)} {...props}>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={isPending}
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
                disabled={isPending}
                onClick={() => switchChain(supportedId)}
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
