'use client'

import type { ComponentProps, FC } from 'react'
import Link from 'next/link'
import { Connect } from '@/domains/wallet/components/connect'
import { SwitchChain } from '@/domains/wallet/components/switch-chain'
import { appConfig } from '@/shared/config/app'
import { environmentConfig } from '@/shared/config/environment'
import { cn } from '@/shared/lib/utils/cn'

export const Header: FC<ComponentProps<'header'>> = ({ className, ...props }) => {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md',
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex min-h-16 w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Link
            href={'/'}
            className="text-base font-semibold tracking-tight transition-opacity hover:opacity-80 sm:text-lg"
          >
            {appConfig.appName}
          </Link>
          <span className="rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {environmentConfig.environment}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <SwitchChain />
          <Connect />
        </div>
      </div>
    </header>
  )
}
