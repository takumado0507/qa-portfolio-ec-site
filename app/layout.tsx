import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Noto_Sans_JP } from 'next/font/google'
import { NoticeProvider } from '@/components/notice-provider'
import { QaDebugPanel } from '@/components/qa-debug-panel'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const notoSansJp = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-sans-jp' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'QA TEST STORE | QAテスト検証用ECサイト',
  description: '在庫・カート・送料・ポイントの境界値や異常系を検証するためのQAテスト用ECサイト',
  generator: 'v0.app',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f7f8fa',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} ${geistMono.variable} bg-background`}>
      <body className="min-h-screen font-sans antialiased">
        <NoticeProvider>
          <SiteHeader />
          <main className="mx-auto max-w-6xl px-6 pt-8 pb-28">{children}</main>
          <QaDebugPanel />
        </NoticeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
