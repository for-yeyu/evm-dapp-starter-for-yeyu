'use client'

import Link from 'next/link'
import { buttonVariants } from '@/shared/ui/shadcn/button'

// oxlint-disable-next-line no-shadow-restricted-names
export default function Error() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">Error</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred while rendering this route segment.
      </p>
      <Link className={buttonVariants({ variant: 'outline', className: 'mt-6' })} href="/">
        Back to home
      </Link>
    </div>
  )
}
