'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

declare global {
  interface Window { Razorpay: any }
}

interface PaymentButtonProps {
  resumeId: string
  userName: string
  userEmail: string
  userPhone?: string
  onSuccess?: () => void
}

export default function PaymentButton({
  resumeId,
  userName,
  userEmail,
  userPhone = '',
  onSuccess,
}: PaymentButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [offerInfo, setOfferInfo] = useState<{
    offerActive: boolean
    remaining: number
    claimed: number
  } | null>(null)

  // Check if free offer is active
  useEffect(() => {
    fetch('/api/free-claim')
      .then(r => r.json())
      .then(data => setOfferInfo(data))
      .catch(() => setOfferInfo({ offerActive: false, remaining: 0, claimed: 0 }))
  }, [])

  // ─── FREE CLAIM ───
  async function handleFreeClaim() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/free-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        // Offer ended between check and claim — fall through to payment
        setOfferInfo({ offerActive: false, remaining: 0, claimed: 50 })
        setLoading(false)
        return
      }
      onSuccess?.()
      router.push(`/success?id=${resumeId}`)
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  // ─── RAZORPAY (test mode) ───
  async function handlePayment() {
    setLoading(true)
    setError('')
    try {
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to create order')
      }
      if (!window.Razorpay) {
        throw new Error('Payment system not loaded. Please refresh.')
      }
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ResumeAI',
        description: 'Resume + Cover Letter PDF',
        order_id: orderData.orderId,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                resumeId,
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.error || 'Payment verification failed')
            }
            onSuccess?.()
            router.push(`/success?id=${resumeId}`)
          } catch (verifyError: any) {
            setError(verifyError.message || 'Payment verification failed.')
            setLoading(false)
          }
        },
        prefill: { name: userName, email: userEmail, contact: userPhone },
        theme: { color: '#4F46E5' },
        modal: { ondismiss: () => setLoading(false) },
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (response: any) => {
        setError(`Payment failed: ${response.error.description}`)
        setLoading(false)
      })
      rzp.open()
    } catch (err: any) {
      setError(err.message || 'Payment failed. Please try again.')
      setLoading(false)
    }
  }

  // ─── Loading offer check ───
  if (offerInfo === null) {
    return (
      <div className="w-full h-12 rounded-xl animate-pulse" style={{ background: '#e0e7ff' }} />
    )
  }

  // ─── FREE OFFER ACTIVE ───
  if (offerInfo.offerActive) {
    return (
      <div className="w-full space-y-3">
        {/* Offer banner */}
        <div
          className="w-full rounded-xl p-3 text-center border"
          style={{ background: '#f0fdf4', borderColor: '#86efac' }}>
          <p className="text-sm font-bold" style={{ color: '#166534' }}>
            🎉 Launch Offer — 100% FREE
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#15803d' }}>
            {offerInfo.remaining} of 50 free slots remaining · No payment needed
          </p>
        </div>

        {/* Free download button */}
        <button
          onClick={handleFreeClaim}
          disabled={loading}
          className="w-full font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-base"
          style={{ background: '#16a34a', color: '#ffffff' }}>
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Unlocking your resume...
            </>
          ) : (
            '🆓 Download for FREE — Limited offer'
          )}
        </button>

        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}

        <p className="text-xs text-center" style={{ color: '#6b7280' }}>
          No credit card needed · Offer ends after 50 resumes
        </p>
      </div>
    )
  }

  // ─── TEST MODE PAYMENT (offer ended or Razorpay test) ───
  return (
    <div className="w-full space-y-3">
      {/* Test mode notice */}
      <div
        className="w-full rounded-xl p-3 border"
        style={{ background: '#fefce8', borderColor: '#fde047' }}>
        <p className="text-xs font-semibold text-center mb-1" style={{ color: '#854d0e' }}>
          ⚠️ Payment in test mode
        </p>
        <p className="text-xs text-center leading-relaxed" style={{ color: '#713f12' }}>
          Use test card: <span className="font-mono font-bold">4111 1111 1111 1111</span>
          <br />
          Expiry: any future date · CVV: any 3 digits
          <br />
          Or UPI test ID: <span className="font-mono font-bold">success@razorpay</span>
        </p>
      </div>

      {/* Pay button */}
      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-base disabled:opacity-60"
        style={{ background: '#4f46e5', color: '#ffffff' }}>
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Opening payment...
          </>
        ) : (
          '🔓 Pay ₹49 & Download (Test Mode)'
        )}
      </button>

      {error && (
        <p className="text-sm text-red-600 text-center">{error}</p>
      )}

      <p className="text-xs text-center" style={{ color: '#9ca3af' }}>
        Test mode · No real money charged · Razorpay secured
      </p>
    </div>
  )
}