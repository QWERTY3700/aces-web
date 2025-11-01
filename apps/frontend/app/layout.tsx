import './globals.css'
import type { Metadata } from 'next'
import { Providers } from './providers'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'ACES Platform',
  description: 'Advanced Customer Engagement Suite',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={cn('min-h-screen bg-background font-sans antialiased')}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
