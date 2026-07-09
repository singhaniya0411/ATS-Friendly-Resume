import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

const FREE_LIMIT = 50

export async function GET() {
  try {
    const admin = createAdminClient()
    const { data } = await admin
      .from('site_config')
      .select('value')
      .eq('key', 'free_resumes_claimed')
      .single()

    const claimed = parseInt(data?.value || '0')
    return NextResponse.json({
      claimed,
      limit: FREE_LIMIT,
      offerActive: claimed < FREE_LIMIT,
      remaining: Math.max(0, FREE_LIMIT - claimed),
    })
  } catch {
    return NextResponse.json({ offerActive: false, claimed: 0, limit: 50, remaining: 0 })
  }
}

export async function POST(request: Request) {
  try {
    const { resumeId } = await request.json()
    if (!resumeId) {
      return NextResponse.json({ success: false, error: 'resumeId required' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Get current count
    const { data: config } = await admin
      .from('site_config')
      .select('value')
      .eq('key', 'free_resumes_claimed')
      .single()

    const claimed = parseInt(config?.value || '0')

    if (claimed >= FREE_LIMIT) {
      return NextResponse.json({
        success: false,
        error: 'Free offer has ended',
        offerActive: false,
      })
    }

    // Increment counter
    await admin
      .from('site_config')
      .update({ value: String(claimed + 1) })
      .eq('key', 'free_resumes_claimed')

    // Mark resume as paid (free unlock)
    await admin
      .from('resumes')
      .update({
        status: 'paid',
        payment_id: `FREE_CLAIM_${Date.now()}`,
        updated_at: new Date().toISOString(),
      })
      .eq('id', resumeId)

    return NextResponse.json({
      success: true,
      claimed: claimed + 1,
      remaining: FREE_LIMIT - claimed - 1,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}