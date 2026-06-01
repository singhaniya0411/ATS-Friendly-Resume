import { NextResponse } from 'next/server'
import { sendResumeReadyEmail } from '@/lib/resend'

export async function POST(request: Request) {
  try {
    const { resumeId, userEmail, userName } = await request.json()

    if (!resumeId || !userEmail) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    await sendResumeReadyEmail({
      to: userEmail,
      name: userName || 'there',
      resumeId,
      appUrl: process.env.NEXT_PUBLIC_APP_URL!,
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    // Non-fatal — log but don't break the payment flow
    console.error('[email] Send failed:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}