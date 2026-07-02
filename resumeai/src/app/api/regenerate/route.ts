import { Suspense } from 'react';
import { FormData } from './../../../../types/resume';
import { calculateAtsScore } from "@/lib/atsScore"
import { analyseKeywords, generateResume } from "@/lib/gemini"
import { createRouteClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import JdMatchScore from "../../../components/resume/JdMatchScore"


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

  const {data:existingResume,error:fetchError} = await supabase.from('resumes').select('id,user_id,status').eq('id',resumeId).eq('user_id',user.id).single()

  if(fetchError || !existingResume){
    console.error('[regenerate] Resume fetch error:',fetchError)
    return NextResponse.json({success:false,error:'Resume not found'},{status:404})
  }
  console.log('[regenerate] Resume found, status:',existingResume.status);


  const {data:profile} = await supabase.from('profiles').select('plan').eq('id',user.id).single()

  const isPro = profile?.plan==='pro'

  if(!isPro && existingResume.status!=='paid'){
    return NextResponse.json(
      {success:false,
        error:'Please unlock this resume first',
        code:'PAYMENT_REQUIRED'
      },
      {status:403}
    )
  }

  await supabase.from('resumes').update({
    status:'generating',
    form_data:formData,
    target_role:formData.target?.role||'',
    updated_at:new Date().toISOString(),
  }).eq('id',resumeId)


  console.log('[regenerate] Calling Gemini...')
  const result = await generateResume(formData)

  if(!result.success || !result.resumeJson){
    console.error('[regenerate] Gemini failed:',result.error)

    await supabase.from('resumes').update({status:'paid'}).eq('id',resumeId)

    return NextResponse.json(
    {success:false,error:result.error || 'Regeneration failed'},
    {status:500}
  )}
  

  console.log('[regenerate] Gemini succeeded')

  const atsScore = calculateAtsScore(result.resumeJson)
  const hasJd = !!(formData.target?.jdText && formData.target.jdText.trim().length>50)

  let jdMatchScore = 0
  let jdMatchReason =''
  let keywordsPresent:string[]=[]
  let keywordsMissing:string[]=[]

  if(hasJd){
    console.log('[regenerate] Running keyword analysis...')
    const analysis = await analyseKeywords(result.resumeJson,formData.target.jdText)
    if(analysis.success && analysis.result){
      jdMatchReason=analysis.result.reason
      jdMatchScore=analysis.result.score
      keywordsPresent=analysis.result.keywords.present
      keywordsMissing=analysis.result.keywords.missing

      console.log('[regenerate] Analysis done, score:',jdMatchScore)
    }else{
      console.warn('[regenerate] Analysis failed:',analysis.error)
    }
  }

  console.log('[regenerate] Saving to DB...')
  const {data:updatedData,error:updateError} = await supabase.from('resumes').update({
    resume_json:result.resumeJson,
    cover_letter:result.resumeJson.coverLetter || '',
    ats_score:atsScore,
    jd_text:formData.target?.jdText || null,
    jd_match_score:jdMatchScore,
    jd_match_reason : jdMatchReason || null,
    keywords_present:keywordsPresent,
    keywords_missing:keywordsMissing,
    status:'paid',
    updated_at:new Date().toISOString(),
  }).eq('id',resumeId).eq('user_id',user.id).select()

  if(updateError){
    console.error('[regenerate] DB update error:',updateError.message)
    return NextResponse.json(
      {success:false,error:'Update failed - row not found or permission denied'},
      {status:500}
    )
  }

  console.log('[regenerate] Successfully updated resume:',resumeId)
  return NextResponse.json({
    success:true,
    data:{resumeId,atsScore,JdMatchScore}
  })
}