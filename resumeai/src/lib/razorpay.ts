import Razorpay from 'razorpay'
import crypto from 'crypto'

// ─── Razorpay instance (server-side only) ───
export const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

// ─── Create an order ───
export async function createOrder(
  amountInPaise: number,
  receiptId: string,
  notes?: Record<string, string>
) {
  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: receiptId.slice(0, 40), // Razorpay max 40 chars
    notes: notes || {},
  })
  return order
}

// ─── Verify payment signature ───
// CRITICAL: Never skip this. Prevents payment bypass attacks.
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex')
  return expectedSignature === signature
}