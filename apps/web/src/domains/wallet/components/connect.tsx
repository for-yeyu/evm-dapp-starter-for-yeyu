'use client'

import type { ComponentProps, FC } from 'react'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import { ChevronDownIcon, LogOutIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils/cn'
import { formatLongText } from '@/shared/lib/utils/formatter/formatters'
import { Button } from '@/shared/ui/shadcn/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/shadcn/dropdown-menu'
import { useWalletAccount } from '../hooks/use-wallet-account'
import { useWalletDisconnect } from '../hooks/use-wallet-disconnect'
import { AccountIcon } from './account-icon'

export const Connect: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  const account = useWalletAccount()
  const { disconnect, isPending } = useWalletDisconnect()
  const { openConnectModal } = useConnectModal()

  return (
    <div className={cn('inline-flex', className)} {...props}>
      {account != null ? (
        <DropdownMenu>
          <DropdownMenuTrigger disabled={isPending} render={<Button variant="outline" />}>
            <AccountIcon account={account} />
            <span className="font-mono text-xs">
              {formatLongText(account, { headTailLength: 4 })}
            </span>
            <ChevronDownIcon className="size-3.5 text-muted-foreground transition-transform duration-150 in-aria-expanded:rotate-180" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem variant="destructive" disabled={isPending} onClick={disconnect}>
              <LogOutIcon />
              <span>Disconnect</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button onClick={openConnectModal}>Connect wallet</Button>
      )}
    </div>
  )
}
