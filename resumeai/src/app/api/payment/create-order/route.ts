import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { createOrder } from '@/lib/razorpay'

export async function POST(request: Request) {
  try {
    const { resumeId } = await request.json()

    if (!resumeId) {
      return NextResponse.json({ error: 'resumeId is required' }, { status: 400 })
    }

    // ─── Auth ───
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
    }

    // ─── Verify resume belongs to user ───
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('id, status, user_id')
      .eq('id', resumeId)
      .eq('user_id', session.user.id)
      .single()

    if (fetchError || !resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 })
    }

    // ─── Don't create a new order if already paid ───
    if (resume.status === 'paid') {
      return NextResponse.json({ error: 'Already paid' }, { status: 400 })
    }

    // ─── Create Razorpay order ───
    // Amount: ₹49 = 4900 paise
    const order = await createOrder(4900, resumeId, {
      resumeId,
      userId: session.user.id,
    })

    // ─── Store in payments table ───
    const { error: insertError } = await supabase
      .from('payments')
      .insert({
        user_id: session.user.id,
        resume_id: resumeId,
        razorpay_order_id: order.id,
        amount: 4900,
        currency: 'INR',
        status: 'created',
      })

    if (insertError) {
      console.error('[create-order] DB insert error:', insertError)
      // Non-fatal — still return order
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })

  } catch (error: any) {
    console.error('[create-order] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create payment order' },
      { status: 500 }
    )
  }
}