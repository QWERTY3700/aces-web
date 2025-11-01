import './globals.css'
import type { Metadata } from 'next'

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
      <body>{children}</body>
    </html>
  )
}
