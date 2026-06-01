import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY!)

export async function sendResumeReadyEmail({
  to,
  name,
  resumeId,
  appUrl,
}: {
  to: string
  name: string
  resumeId: string
  appUrl: string
}) {
  const downloadUrl = `${appUrl}/preview?id=${resumeId}`

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject: `Your resume is ready — ResumeAI`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px 24px;">
        <h1 style="font-size: 24px; font-weight: 700; color: #111; margin-bottom: 8px;">
          Your resume is ready! 🎉
        </h1>
        <p style="font-size: 15px; color: #555; margin-bottom: 24px;">
          Hi ${name},<br/><br/>
          Your ATS-optimised resume and cover letter are ready to download.
        </p>
        <a
          href="${downloadUrl}"
          style="display: inline-block; background: #4F46E5; color: white; font-weight: 600; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-size: 15px;"
        >
          Download Resume PDF →
        </a>
        <p style="font-size: 12px; color: #999; margin-top: 32px;">
          This link will work forever — your resume is saved to your dashboard.<br/>
          ResumeAI · Built for Indian engineering students
        </p>
      </div>
    `,
  })
}