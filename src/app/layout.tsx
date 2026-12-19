import type { Metadata } from 'next'
import { Poppins, Inter, Caveat } from 'next/font/google'
import { getSiteUrl } from '@/lib/utils'
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-caveat',
  display: 'swap',
})

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'EpiKrafts Publications',
    template: '%s | EpiKrafts Publications',
  },
  description:
    "EpiKrafts Publications — Children's activity books, adult puzzles, educational books, geography-based puzzles, and creative publications for all ages.",
  keywords: [
    'EpiKrafts',
    'EpiKrafts Publications',
    'activity books',
    'children books',
    'adult puzzles',
    'educational books',
    'puzzle books',
    'geography books',
    'seasonal books',
  ],
  authors: [{ name: 'EpiKrafts Publications' }],
  creator: 'EpiKrafts Publications',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'EpiKrafts Publications',
    title: 'EpiKrafts Publications',
    description:
      "Discover our collection of children's activity books, adult puzzles, and educational publications.",
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EpiKrafts Publications',
    description:
      "Discover our collection of children's activity books, adult puzzles, and educational publications.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${inter.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased bg-white text-[#171717]">
        {children}
      </body>
    </html>
  )
}
