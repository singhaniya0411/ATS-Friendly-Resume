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
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorised — please log in' },
        { status: 401 }
      )
    }

    // ─── Update status to generating ───
    await supabase
      .from('resumes')
      .update({ status: 'generating' })
      .eq('id', resumeId)
      .eq('user_id', session.user.id)

    // ─── Step 1: Generate resume ───
    console.log(`[generate] Calling Gemini for resume ${resumeId}`)
    const result = await generateResume(formData)

    if (!result.success || !result.resumeJson) {
      await supabase
        .from('resumes')
        .update({ status: 'failed' })
        .eq('id', resumeId)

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
      console.log("Resume JSON:",result.resumeJson)
      console.log("JD Description:",formData.target.jdText)
      const analysis = await analyseKeywords(result.resumeJson, formData.target.jdText)

      console.log(analysis)

      if (analysis.success && analysis.result) {
        jdMatchScore = analysis.result.score
        jdMatchReason = analysis.result.reason
        keywordsPresent = analysis.result.keywords.present
        keywordsMissing = analysis.result.keywords.missing
      }
    }

    // ─── Step 3: Save everything to DB ───
    const { error: updateError } = await supabase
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