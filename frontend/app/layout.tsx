import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cairo, Tajawal } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { storefrontThemeScript } from '@/lib/store-theme'
import './globals.css'

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
})

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  variable: '--font-tajawal',
  weight: ['400', '500', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://alhussain-laptops.vercel.app'),
  title: 'الحسين للاب توب - أفضل لاب توبات مستوردة في مصر',
  description:
    'متجر الحسين للاب توب في شبين القناطر — لابتوبات مستوردة (جديدة ومستعملة ومجددة) بأفضل الأسعار وضمان حقيقي، مع إكسسوارات وتقسيط وشحن لجميع المحافظات.',
  applicationName: 'الحسين للاب توب',
  icons: {
    icon: { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    apple: { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    siteName: 'الحسين للاب توب',
    title: 'الحسين للاب توب - أفضل لاب توبات مستوردة في مصر',
    description:
      'لابتوبات مستوردة بأفضل الأسعار وضمان حقيقي، مع إكسسوارات وتقسيط وشحن لجميع المحافظات.',
    images: [{ url: '/icon.png', width: 512, height: 512, alt: 'الحسين للاب توب' }],
  },
  twitter: {
    card: 'summary',
    title: 'الحسين للاب توب',
    description: 'لابتوبات مستوردة بأفضل الأسعار وضمان حقيقي في مصر.',
    images: ['/icon.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Pinch-zoom stays enabled (accessibility); the old maximumScale: 1 blocked it.
  themeColor: [
    { color: '#0A625C' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning className={`${cairo.variable} ${tajawal.variable} bg-canvas`}>
      <head><script dangerouslySetInnerHTML={{ __html: storefrontThemeScript }} /></head>
      <body className="antialiased font-body text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[1000] focus:rounded-lg focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-white"
        >
          تخطي إلى المحتوى
        </a>
        <ThemeProvider>{children}</ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

