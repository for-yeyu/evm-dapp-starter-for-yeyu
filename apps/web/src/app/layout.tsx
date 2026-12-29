import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@/shared/styles/index.css'
import { appConfig } from '@/shared/config/app'
import { cn } from '@/shared/lib/utils/cn'
import { fontsClassName } from '@/shared/styles/fonts'
import { AppProviders } from '@/widgets/app-providers/app-providers'
import { Header } from '@/widgets/header/header'

export const metadata: Metadata = {
  title: appConfig.appName,
  description:
    'Domain-colocated EVM DApp monorepo starter with Next.js, RainbowKit, wagmi, Hono, and Vite Plus.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(fontsClassName, 'font-sans antialiased')}>
        <AppProviders>
          <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
            <Header />
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
              {children}
            </main>
          </div>
        </AppProviders>
      </body>
    </html>
  )
}
