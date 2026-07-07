import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { generateResume, analyseKeywords } from '@/lib/gemini'
import { calculateAtsScore } from '@/lib/atsScore'
import { FormData } from '@/../types/resume'

export const maxDuration = 60
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { formData, resumeId } = body as { formData: FormData; resumeId: string }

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

    const supabase = await createRouteClient()

    // getUser() re-validates against the Supabase Auth server instead of
    // trusting the session cookie as-is — getSession() alone is not safe
    // for authorization decisions on the server.
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorised — please log in' },
        { status: 401 }
      )
    }

    // ─── STOPGAP: preserve payment state across this route ───
    // `status` is currently overloaded to track BOTH payment ('paid') and
    // generation lifecycle ('generating' | 'generated' | 'failed'). Until
    // that's split into two columns (payment_status / generation_status),
    // we must read the existing status first and re-apply 'paid' on every
    // write in this route, or a paid resume gets silently un-paid the
    // moment it's (re)generated — which is exactly what caused resumes to
    // render blurred after generation despite being paid for.
    const { data: existing, error: fetchError } = await supabase
      .from('resumes')
      .select('status')
      .eq('id', resumeId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !existing) {
      return NextResponse.json(
        { success: false, error: 'Resume not found' },
        { status: 404 }
      )
    }

    const wasPaid = existing.status === 'paid'

    // ─── Update status to generating (preserve paid) ───
    await supabase
      .from('resumes')
      .update({ status: wasPaid ? 'paid' : 'generating' })
      .eq('id', resumeId)
      .eq('user_id', user.id)

    // ─── Step 1: Generate resume ───
    // console.log(`[generate] Calling Gemini for resume ${resumeId}`)
    const result = await generateResume(formData)

    if (!result.success || !result.resumeJson) {
      // Preserve paid status even on failure — a failed regeneration
      // should never revoke access to an already-paid resume.
      await supabase
        .from('resumes')
        .update({ status: wasPaid ? 'paid' : 'failed' })
        .eq('id', resumeId)
        .eq('user_id', user.id)

      return NextResponse.json(
        { success: false, error: result.error || 'AI generation failed' },
        { status: 500 }
      )
    }

    const atsScore = calculateAtsScore(result.resumeJson)
    const hasJd = !!(formData.target?.jdText?.trim().length > 50)

    // ─── Step 2: Analyse keywords (only if JD provided) ───
    let jdMatchScore = 0
    let jdMatchReason = ''
    let keywordsPresent: string[] = []
    let keywordsMissing: string[] = []

    if (hasJd) {
      console.log(`[generate] Analysing keywords for resume ${resumeId}`)
      console.log("Resume JSON:", result.resumeJson)
      console.log("JD Description:", formData.target.jdText)
      const analysis = await analyseKeywords(result.resumeJson, formData.target.jdText)

      console.log(analysis)

      if (analysis.success && analysis.result) {
        jdMatchScore = analysis.result.score
        jdMatchReason = analysis.result.reason
        keywordsPresent = analysis.result.keywords.present
        keywordsMissing = analysis.result.keywords.missing
      }
    }

    // ─── Step 3: Save everything to DB (preserve paid) ───
    const { data: updatedRows, error: updateError } = await supabase
      .from('resumes')
      .update({
        resume_json: result.resumeJson,
        cover_letter: result.resumeJson.coverLetter,
        ats_score: atsScore,
        jd_text: formData.target?.jdText || null,
        jd_match_score: jdMatchScore,
        jd_match_reason: jdMatchReason || null,
        keywords_present: keywordsPresent,
        keywords_missing: keywordsMissing,
        status: wasPaid ? 'paid' : 'generated',
        updated_at: new Date().toISOString(),
      })
      .eq('id', resumeId)
      .eq('user_id', user.id)
      .select('id')

    if (updateError) {
      console.error('[generate] DB update error:', updateError)
      return NextResponse.json(
        { success: false, error: 'Database error while saving resume' },
        { status: 500 }
      )
    }

    // .update() can "succeed" with zero rows affected if the id/user_id
    // filter matched nothing (e.g. stale resumeId, race with a delete).
    // Catch that instead of returning success: true on a no-op write.
    if (!updatedRows || updatedRows.length === 0) {
      console.error(`[generate] Update matched 0 rows for resume ${resumeId}`)
      return NextResponse.json(
        { success: false, error: 'Resume not found or already updated' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        resumeJson: result.resumeJson,
        atsScore,
        jdMatchScore,
        jdMatchReason,
        keywordsPresent,
        keywordsMissing,
        hasJd,
        resumeId,
      }
    })

  } catch (error) {
    console.error('[generate] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unexpected error' },
      { status: 500 }
    )
  }
}