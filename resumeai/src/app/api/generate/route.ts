import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/../../lib/supabase/server'  // Fixed import path
import { generateResume } from '@/../../lib/gemini'  // Fixed import path
import { calculateAtsScore } from '@/../../lib/atsScore'  // Fixed import path

/**
 * POST handler for resume generation
 * @param {Request} request - The incoming request object
 * @returns {Promise<NextResponse>}
 */
export async function POST(request: Request) {
  try {
    // ─── 1. Parse request body ───
    const body = await request.json()
    const { formData, resumeId } = body

    // ─── 2. Basic validation ───
    if (!formData || !resumeId) {
      return NextResponse.json(
        { success: false, error: 'formData and resumeId are required' },
        { status: 400 }
      )
    }

    if (!formData.personal?.name || !formData.personal?.email) {
      return NextResponse.json(
        { success: false, error: 'Name and email are required' },
        { status: 400 }
      )
    }

    // ─── 3. Get Supabase client and verify auth ───
    // NOTE: createServerSupabaseClient is now async
    const supabase = await createServerSupabaseClient()
    
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorised — please log in' },
        { status: 401 }
      )
    }

    // ─── 4. Update resume status to 'generating' ───
    const { error: updateStatusError } = await supabase
      .from('resumes')
      .update({ 
        status: 'generating',
        updated_at: new Date().toISOString()
      })
      .eq('id', resumeId)
      .eq('user_id', session.user.id)

    if (updateStatusError) {
      console.error('[generate] Error updating status:', updateStatusError)
      // Continue anyway - the generation might still work
    }

    // ─── 5. Call Gemini AI ───
    console.log(`[generate] Calling Gemini for resume ${resumeId}`)
    const result = await generateResume(formData)

    if (!result.success || !result.resumeJson) {
      // Update status to failed
      await supabase
        .from('resumes')
        .update({ 
          status: 'failed',
          updated_at: new Date().toISOString()
        })
        .eq('id', resumeId)
        .eq('user_id', session.user.id)

      return NextResponse.json(
        { success: false, error: result.error || 'AI generation failed' },
        { status: 500 }
      )
    }

    // ─── 6. Calculate ATS score ───
    const atsScore = calculateAtsScore(result.resumeJson)
    console.log(`[generate] ATS score: ${atsScore}`)

    // ─── 7. Save to database ───
    const { error: updateError } = await supabase
      .from('resumes')
      .update({
        resume_json: result.resumeJson,
        cover_letter: result.resumeJson.coverLetter,
        ats_score: atsScore,
        status: 'generated',
        updated_at: new Date().toISOString(),
      })
      .eq('id', resumeId)
      .eq('user_id', session.user.id)

    if (updateError) {
      console.error('[generate] DB update error:', updateError)
      return NextResponse.json(
        { success: false, error: 'Database error while saving resume' },
        { status: 500 }
      )
    }

    // ─── 8. Return success ───
    return NextResponse.json({
      success: true,
      data: {
        resumeJson: result.resumeJson,
        atsScore,
        resumeId,
      }
    })

  } catch (error) {
    console.error('[generate] Unexpected error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unexpected server error'
      },
      { status: 500 }
    )
  }
}