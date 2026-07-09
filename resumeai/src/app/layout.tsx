import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Script from 'next/script'
import OfferBanner from '@/components/ui/OfferBanner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'ResumeAI — ATS-ready resume in 30 seconds | ₹49',
    template: '%s — ResumeAI',
  },
  description: 'AI-powered resume and cover letter generator for Indian engineering students. ATS-optimised PDF in 30 seconds. Only ₹49. Built by a CS student.',
  keywords: [
    'resume builder india',
    'ATS resume',
    'placement resume',
    'engineering student resume',
    'resume generator india',
    'AI resume builder',
    'resume for freshers india',
    'cover letter generator india',
  ],
  authors: [{ name: 'ResumeAI' }],
  creator: 'ResumeAI',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  ),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'ResumeAI',
    title: 'ResumeAI — ATS-ready resume in 30 seconds',
    description: 'AI resume generator for Indian engineering students. ATS-optimised PDF. Only ₹49.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ResumeAI — ATS-ready resume in 30 seconds',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ResumeAI — ATS-ready resume in 30 seconds',
    description: 'AI resume generator for Indian engineering students. Only ₹49.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <OfferBanner/>
        {children}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}