import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CRYPTO VIZ - Real-time Cryptocurrency Monitoring',
  description: 'Real-time cryptocurrency monitoring and analytics platform with dynamic visualizations',
  keywords: ['cryptocurrency', 'bitcoin', 'ethereum', 'real-time', 'monitoring', 'analytics'],
  authors: [{ name: 'CRYPTO VIZ Team' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    title: 'CRYPTO VIZ - Real-time Cryptocurrency Monitoring',
    description: 'Real-time cryptocurrency monitoring and analytics platform',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CRYPTO VIZ',
    description: 'Real-time cryptocurrency monitoring and analytics platform',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
            <main className="container mx-auto px-4 py-8">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  )
}