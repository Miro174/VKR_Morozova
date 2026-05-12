import type { Metadata } from 'next'
import { Manrope, Literata } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { Providers } from '@/components/Providers'

const manrope = Manrope({
  variable: '--font-body',
  subsets: ['latin', 'cyrillic'],
})

const literata = Literata({
  variable: '--font-display',
  subsets: ['latin', 'cyrillic'],
  weight: ['600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Безопасность лекарств',
  description: 'Проверьте совместимость ваших препаратов — быстро и понятно',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru">
      <body className={`${manrope.variable} ${literata.variable} font-body antialiased`}>
        <Providers>
          {children}
          <Toaster richColors position="top-center" />
        </Providers>
      </body>
    </html>
  )
}
