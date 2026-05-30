// TEMPORARY — delete before launch
import { NextResponse } from 'next/server'
import { generateResume } from '@/../lib/gemini'
import { calculateAtsScore } from '@/../lib/atsScore'
import { FormData } from '@/../types/resume'

export async function POST(request: Request) {
  const { formData } = await request.json() as { formData: FormData }

  const result = await generateResume(formData)

  if (!result.success || !result.resumeJson) {
    return NextResponse.json({ success: false, error: result.error })
  }

  const atsScore = calculateAtsScore(result.resumeJson)

  return NextResponse.json({
    success: true,
    atsScore,
    resumeJson: result.resumeJson
  })
}