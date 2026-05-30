// lib/pdf-generator.ts
import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'
import { ResumeJSON } from '@/../types/resume'
import ResumeDoc from '@/../components/resume/ResumeDoc'
import CoverLetterDoc from '@/../components/resume/CoverLetterDoc'

export async function generateResumePdf(
  data: ResumeJSON
): Promise<Buffer> {
  return Buffer.from(
    await renderToBuffer(
      <ResumeDoc data={data} />
    )
  )
}

export async function generateCoverLetterPdf(
  data: ResumeJSON,
  targetRole?: string
): Promise<Buffer> {
  return Buffer.from(
    await renderToBuffer(
      <CoverLetterDoc
        data={data}
        targetRole={targetRole}
      />
    )
  )
}

export function createFilename(name: string, type: 'resume' | 'cover-letter'): string {
  const safeName = name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return `${safeName}-${type}.pdf`
}