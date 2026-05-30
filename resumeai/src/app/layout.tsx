import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Script from 'next/script'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ResumeAI — ATS-ready resume in 30 seconds',
  description: 'AI-powered resume and cover letter generator for Indian engineering students. ATS-optimised PDF. Only ₹49.',
  keywords: 'resume builder india, ATS resume, placement resume, engineering student resume',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        {/* Razorpay script — loaded once here, available everywhere */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}