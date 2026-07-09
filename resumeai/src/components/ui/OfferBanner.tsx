'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function OfferBanner() {
  const [info, setInfo] = useState<{ remaining: number; offerActive: boolean } | null>(null)
  // const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Check if dismissed in this session
    // const isDismissed = sessionStorage.getItem('offer_banner_dismissed')
    // if (isDismissed) { setDismissed(true); return }

    fetch('/api/free-claim')
      .then(r => r.json())
      .then(data => setInfo(data))
      .catch(() => {})
  }, [])

  if (!info?.offerActive) return null

  return (
    <div
      className="w-full py-2.5 px-4 flex items-center justify-center gap-3 text-sm relative"
      style={{ background: '#4f46e5', color: '#ffffff' }}>
      <span className="text-base">🎉</span>
      <span className="font-medium">
        Launch offer: First <span className="font-bold">50 resumes completely FREE</span>
        {' '}·{' '}
        <span style={{ color: '#c7d2fe' }}>
          {info.remaining} slots left
        </span>
      </span>
      <Link
        href="/generate"
        className="font-bold px-3 py-1 rounded-lg text-xs ml-1 flex-shrink-0"
        style={{ background: '#ffffff', color: '#4f46e5' }}>
        Claim free →
      </Link>
      {/* <button
        onClick={() => {
          // setDismissed(true)
          // sessionStorage.setItem('offer_banner_dismissed', 'true')
        }}
        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 text-white text-lg leading-none"
        aria-label="Dismiss">
        ×
      </button> */}
    </div>
  )
}