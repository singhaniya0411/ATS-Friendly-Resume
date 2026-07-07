import { FormData } from './../../../../types/resume';
import { calculateAtsScore } from "@/lib/atsScore"
import { analyseKeywords, generateResume } from "@/lib/gemini"
import { createRouteClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"



function detectProfileChange(oldData: FormData | null | undefined, newData: FormData): boolean {

  if (!oldData) return true
  if (!oldData.personal || !newData.personal) return false

  if(oldData.personal?.name!==newData.personal?.name){        return true
  }
  const oldCollege = oldData.education?.[0]?.college || ''
  const newCollege = newData.education?.[0]?.college || ''
  if(oldCollege!==newCollege){
    return true
  }

  const oldProjects = (oldData.projects || []).map(p=>p.name).sort().join(',')
  const newProjects = (newData.projects || []).map(p=>p.name).sort().join(',')
  if(oldProjects!==newProjects) return true

  const oldSkills = [
    ...(oldData.skills?.languages || []),
    ...(oldData.skills?.frontend||[]),
    ...(oldData.skills?.framework ||[]),
    ...(oldData.skills?.aiml||[]),
    ...(oldData.skills?.backend||[]),
    ...(oldData.skills?.tools||[]),
    ...(oldData.skills?.vector_databases||[]),
  ]
  const newSkills = [
    ...(newData.skills?.languages || []),
    ...(newData.skills?.frontend||[]),
    ...(newData.skills?.framework ||[]),
    ...(newData.skills?.aiml||[]),
    ...(newData.skills?.backend||[]),
    ...(newData.skills?.tools||[]),
    ...(newData.skills?.vector_databases||[]),
  ]

  const addedSkills = newSkills.filter(s=>!oldSkills.includes(s))
  if(addedSkills.length>5){
    return true
  }
  return false
}

export const maxDuration = 60;
export const dynamic = 'force-dynamic'

export async function POST(request:Request){
  let body:any
  try {
    body = await request.json()
  } catch (e) {
    console.error('[regenerate] Failed to parse request body:',e)
    return NextResponse.json({success:false,error:'Invalid request body'},{status:400})
  }

  const {formData,resumeId} = body as {formData:FormData;resumeId:string}

  console.log('[regenerate] resumeId:',resumeId)
  console.log('[regenerate] target role:',formData?.target?.role)

  if(!resumeId || !formData){
    return NextResponse.json(
      {success:false,error:'formData and resumeId are required'},
      {status:400}
    )
  }

  let supabase:any
  try{
    supabase = await createRouteClient()
  }catch(e){
    console.error('[regenerate] Failed to create supabase client:',e)
    return NextResponse.json(
      {success:false,error:'Auth Client failed'},
      {status:500}
    )
  }

  const {data:{user},error:authError} = await supabase.auth.getUser()

  if(authError || !user){
    console.error('[regenerate] Auth failed:',authError)
    return NextResponse.json({success:false,error:'Unauthorised'},{status:401})
  }
  console.log('[regenerate] Authorization as:',user.id)

  const {data:existingResume,error:fetchError} = await supabase.from('resumes').select('id,user_id,status,regen_count,form_data').eq('id',resumeId).eq('user_id',user.id).single()



  // null check BEFORE accessing any properties
  if (fetchError || !existingResume) {
    console.error('[regenerate] Resume fetch error:', fetchError)
    return NextResponse.json({ success: false, error: 'Resume not found' }, { status: 404 })
  }
  console.log('[regenerate] Resume found, status:', existingResume.status)

  // ─── 4. Fetch user plan ← MOVED UP, before isPro is needed ───
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const isPro = profile?.plan === 'pro'  // ← declared here, safe to use below

  // ─── 5. Check payment status ───
  const isAllowed = isPro ||
    existingResume.status === 'paid' ||
    existingResume.status === 'generating'

  if (!isAllowed) {
    return NextResponse.json(
      { success: false, error: 'Please unlock this resume first', code: 'PAYMENT_REQUIRED' },
      { status: 403 }
    )
  }

  // ─── 6. Check regen limit ───
  const existingFormData = existingResume.form_data as FormData | null
  const isProfileChange = detectProfileChange(existingFormData, formData)
  const regenCount = existingResume.regen_count || 0

  console.log('[regenerate] Profile changed:', isProfileChange, 'Regen count:', regenCount)

  if (regenCount >= 3 && isProfileChange && !isPro) {
    return NextResponse.json(
      {
        success: false,
        error: 'Regen limit reached',
        code: 'REGEN_LIMIT',
        regenCount,
      },
      { status: 403 }
    )
  }

  // ─── 7. Set status to generating ───
  // NOTE: this route already does the right thing re: payment status —
  // 'generating' is a transient in-flight state and both the failure path
  // (step 8) and success path (step 9) below explicitly restore 'paid'.
  // This is the pattern /api/generate should also follow once its
  // payment_status/generation_status split lands.
  const { error: generatingUpdateError } = await supabase
    .from('resumes')
    .update({
      status: 'generating',
      form_data: formData,
      target_role: formData.target?.role || '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', resumeId)
    .eq('user_id', user.id)

  if (generatingUpdateError) {
    console.error('[regenerate] Failed to set status=generating:', generatingUpdateError)
    return NextResponse.json(
      { success: false, error: 'Failed to start regeneration' },
      { status: 500 }
    )
  }

  // ─── 8. Generate ───
  console.log('[regenerate] Calling Gemini...')
  const result = await generateResume(formData)

  if (!result.success || !result.resumeJson) {
    console.error('[regenerate] Gemini failed:', result.error)
    await supabase.from('resumes').update({ status: 'paid' }).eq('id', resumeId).eq('user_id', user.id)
    return NextResponse.json({ success: false, error: result.error || 'Regeneration failed' }, { status: 500 })
  }

  console.log('[regenerate] Gemini succeeded')

  const atsScore = calculateAtsScore(result.resumeJson)
  const hasJd = !!(formData.target?.jdText && formData.target.jdText.trim().length > 50)

  let jdMatchScore = 0
  let jdMatchReason = ''
  let keywordsPresent: string[] = []
  let keywordsMissing: string[] = []

  if (hasJd) {
    console.log('[regenerate] Running keyword analysis...')
    const analysis = await analyseKeywords(result.resumeJson, formData.target.jdText)
    if (analysis.success && analysis.result) {
      jdMatchScore = analysis.result.score
      jdMatchReason = analysis.result.reason
      keywordsPresent = analysis.result.keywords.present
      keywordsMissing = analysis.result.keywords.missing
      console.log('[regenerate] Analysis done, score:', jdMatchScore)
    } else {
      console.warn('[regenerate] Analysis failed:', analysis.error)
    }
  }

  // ─── 9. Save to DB ───
  console.log('[regenerate] Saving to DB...')
  const { data: updatedData, error: updateError } = await supabase
    .from('resumes')
    .update({
      resume_json: result.resumeJson,
      cover_letter: result.resumeJson.coverLetter || '',
      ats_score: atsScore,
      jd_text: formData.target?.jdText || null,
      jd_match_score: jdMatchScore,
      jd_match_reason: jdMatchReason || null,
      keywords_present: keywordsPresent,
      keywords_missing: keywordsMissing,
      status: 'paid',
      regen_count: regenCount + 1,
      last_regen_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', resumeId)
    .eq('user_id', user.id)
    .select()

  if (updateError || !updatedData?.length) {
    console.error('[regenerate] DB update error:', updateError?.message)
    return NextResponse.json(
      { success: false, error: 'Database update failed' },
      { status: 500 }
    )
  }

  console.log('[regenerate] Successfully updated resume:', resumeId)
  return NextResponse.json({
    success: true,
    data: { resumeId, atsScore, jdMatchScore }
  })
}