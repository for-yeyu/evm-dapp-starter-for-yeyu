'use client'

import type { ComponentProps, FC } from 'react'
import type { Address } from 'viem'
import { generateAvatarURL } from '@cfx-kit/wallet-avatar'
import Image from 'next/image'
import { cn } from '@/shared/lib/utils/cn'

export const AccountIcon: FC<ComponentProps<'div'> & { account?: Address }> = ({
  className,
  account,
  ...props
}) => {
  return (
    <div
      className={cn('inline-flex size-5 overflow-hidden rounded-full bg-gray-100', className)}
      {...props}
    >
      {account != null && (
        <Image
          className="h-full w-full"
          width="24"
          height="24"
          src={generateAvatarURL(account)}
          alt=""
        />
      )}
    </div>
  )
}
