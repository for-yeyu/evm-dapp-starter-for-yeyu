'use client'

import type { ComponentProps, FC } from 'react'
import Link from 'next/link'
import { appConfig } from '@/shared/config/app'
import { cn } from '@/shared/lib/utils/cn'
import { Connect } from '@/domains/wallet/components/connect'
import { SwitchChain } from '@/domains/wallet/components/switch-chain'

export const Header: FC<ComponentProps<'div'>> = ({ className, ...props }) => {
  return (
    <div
      className={cn('sticky mb-4 flex h-16 w-screen border-b border-dashed', className)}
      {...props}
    >
      <div className="container m-auto flex justify-between">
        <Link href={'/'} className="text-2xl hover:underline">
          {appConfig.appName}
        </Link>

        <div className="flex gap-4">
          <SwitchChain />
          <Connect />
        </div>
      </div>
    </div>
  )
}
