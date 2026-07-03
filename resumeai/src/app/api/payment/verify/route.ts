import { NextResponse } from 'next/server'
import { createRouteClient, createAdminClient } from '@/lib/supabase/server'
import { verifyPaymentSignature } from '@/lib/razorpay'
import { sendResumeReadyEmail } from '@/lib/resend'

export async function POST(request: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      resumeId,
    } = await request.json()

    // ─── Validate all fields present ───
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !resumeId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // ─── CRITICAL: Verify HMAC signature ───
    // This prevents someone from bypassing payment by sending fake confirmation
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )

    if (!isValid) {
      console.error('[verify] Invalid payment signature attempt for order:', razorpay_order_id)
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      )
    }

    // ─── Auth ───
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
    }

    // ─── Use admin client to bypass RLS for payment verification ───
    const adminSupabase = createAdminClient()

    // ─── Update payment record ───
    const { error: paymentError } = await adminSupabase
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'paid',
      })
      .eq('razorpay_order_id', razorpay_order_id)

    if (paymentError) {
      console.error('[verify] Payment update error:', paymentError)
    }

    // ─── Unlock resume ───
    const { error: resumeError } = await adminSupabase
      .from('resumes')
      .update({
        status: 'paid',
        payment_id: razorpay_payment_id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', resumeId)
      .eq('user_id', session.user.id)

    if (resumeError) {
      console.error('[verify] Resume update error:', resumeError)
      return NextResponse.json(
        { error: 'Failed to unlock resume' },
        { status: 500 }
      )
    }

    // ─── Trigger email (non-blocking) ───
    try {
  await sendResumeReadyEmail({
    to: session.user.email || '',
    name: session.user.user_metadata?.full_name || 'there',
    resumeId,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  })
  console.log('[verify] Email sent to:', session.user.email)
} catch (emailError) {
  // Non-fatal — log but don't fail the payment verification
  console.error('[verify] Email send failed:', emailError)
}

    return NextResponse.json({ success: true, resumeId })

  } catch (error: any) {
    console.error('[verify] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}