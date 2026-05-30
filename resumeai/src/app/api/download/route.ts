import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/../lib/supabase/server'
import {
  generateResumePdf,
  generateCoverLetterPdf,
  createFilename
} from '@/../lib/pdf'
import { ResumeJSON } from '@/../types/resume'

export async function POST(request: Request) {
  try {
    const { resumeId, type } = await request.json() as {
      resumeId: string
      type: 'resume' | 'cover_letter'
    }

    if (!resumeId || !type) {
      return NextResponse.json(
        { error: 'resumeId and type are required' },
        { status: 400 }
      )
    }

    // Auth check
    const supabase = await createServerSupabaseClient()

    const {
      data: { session }
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorised' },
        { status: 401 }
      )
    }

    // Fetch resume
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', session.user.id)
      .single()

    if (fetchError || !resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    // Check subscription/payment
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', session.user.id)
      .single()

    const isPro = profile?.plan === 'pro'
    const isPaid = resume.status === 'paid'

    if (!isPaid && !isPro) {
      return NextResponse.json(
        { error: 'Payment required to download' },
        { status: 403 }
      )
    }

    // Generate PDF
    const resumeJson = resume.resume_json as ResumeJSON

    if (!resumeJson) {
      return NextResponse.json(
        { error: 'Resume data not found' },
        { status: 404 }
      )
    }

    let pdfBuffer: Buffer
    let filename: string

    if (type === 'resume') {
      pdfBuffer = await generateResumePdf(resumeJson)
      filename = createFilename(
        resumeJson.name,
        'resume'
      )
    } else {
      pdfBuffer = await generateCoverLetterPdf(
        resumeJson,
        resume.target_role
      )
      filename = createFilename(
        resumeJson.name,
        'cover-letter'
      )
    }

    return new Response(new Uint8Array(pdfBuffer), {
  headers: {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Content-Length': pdfBuffer.length.toString(),
  },
})

  } catch (error) {
    console.error('[download] Error:', error)

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'PDF generation failed',
      },
      { status: 500 }
    )
  }
}