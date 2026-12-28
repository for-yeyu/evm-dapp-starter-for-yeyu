'use client'

import type { ComponentProps, FC } from 'react'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import { disconnect } from '@wagmi/core'
import { wagmiConfig } from '@/shared/lib/web3/wagmi'
import { formatLongText } from '@/shared/lib/utils/formatter/formatters'
import { cn } from '@/shared/lib/utils/cn'
import { Button } from '@/shared/ui/shadcn/button'
import { useEvmStore } from '../store/evm-store'
import { AccountIcon } from './account-icon'

export const Connect: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  const account = useEvmStore((state) => state.connectorAccount)

  const { openConnectModal } = useConnectModal()

  return (
    <div className={cn('group relative inline-flex', className)} {...props}>
      <Button
        className={cn('flex items-center', account != null && 'group-hover:opacity-0')}
        variant="outline"
        onClick={openConnectModal}
      >
        {account != null ? (
          <>
            <AccountIcon account={account} />
            <div className="ml-2">{formatLongText(account, { headTailLength: 4 })}</div>
          </>
        ) : (
          'Connect wallet'
        )}
      </Button>
      {account != null && (
        <Button
          className="absolute inset-0 flex h-auto items-center opacity-0 group-hover:opacity-100"
          variant="destructive"
          onClick={() => disconnect(wagmiConfig)}
        >
          Disconnect
        </Button>
      )}
    </div>
  )
}
