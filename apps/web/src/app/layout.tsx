import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@/shared/styles/index.css'
import { appConfig } from '@/shared/config/app'
import { fontsClassName } from '@/shared/styles/fonts'
import { Providers } from '@/shared/ui/providers/providers'
import { Header } from '@/widgets/header/header'

export const metadata: Metadata = {
  title: appConfig.appName,
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={fontsClassName}>
        <Providers>
          <div className="flex min-h-screen min-w-5xl flex-col bg-gray-300 dark:bg-slate-800">
            <Header />
            <div className="container mx-auto">{children}</div>
          </div>
        </Providers>
      </body>
    </html>
  )
}
