import Link from 'next/link'
import { buttonVariants } from '@/shared/ui/shadcn/button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The route you requested does not exist in this application.
      </p>
      <Link className={buttonVariants({ variant: 'outline', className: 'mt-6' })} href="/">
        Back to home
      </Link>
    </div>
  )
}
