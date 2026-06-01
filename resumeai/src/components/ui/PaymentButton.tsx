'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Razorpay type declaration
declare global {
  interface Window {
    Razorpay: any
  }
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

  const handlePayment = async () => {
    setLoading(true)
    setError('')

    try {
      // ─── 1. Create order on server ───
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId }),
      })

      const orderData = await orderRes.json()

      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to create order')
      }

      // ─── 2. Check Razorpay is loaded ───
      if (!window.Razorpay) {
        throw new Error('Payment system not loaded. Please refresh and try again.')
      }

      // ─── 3. Open Razorpay modal ───
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ResumeAI',
        description: 'Resume + Cover Letter PDF',
        image: `${window.location.origin}/logo.png`, // optional — add logo later
        order_id: orderData.orderId,

        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          // ─── 4. Verify payment on server ───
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

            // ─── 5. Success ───
            onSuccess?.()
            router.push(`/success?id=${resumeId}`)

          } catch (verifyError: any) {
            setError(verifyError.message || 'Payment verification failed. Contact support.')
            setLoading(false)
          }
        },

        prefill: {
          name: userName,
          email: userEmail,
          contact: userPhone,
        },

        notes: { resumeId },

        theme: {
          color: '#4F46E5', // indigo-600
        },

        modal: {
          ondismiss: () => {
            setLoading(false)
          },
          animation: true,
        },
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', (response: any) => {
        setError(`Payment failed: ${response.error.description}`)
        setLoading(false)
      })

      razorpay.open()

    } catch (err: any) {
      setError(err.message || 'Payment failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed text-base"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Opening payment...
          </>
        ) : (
          <>
            🔓 Pay ₹49 & Download
          </>
        )}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600 text-center">{error}</p>
      )}

      <p className="mt-2 text-xs text-gray-400 text-center">
        Secure payment via Razorpay · UPI, Cards, Net Banking accepted
      </p>
    </div>
  )
}