'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ResumeJSON, ResumeRow,ResumeRowV2 } from '@/../types/resume'
import { getScoreLabel } from '@/lib/atsScore'
import BlurredPreview from '@/components/resume/BlurredPreview'
import PaymentButton from '@/components/ui/PaymentButton'
import Navbar from '@/components/ui/Navbar'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { User } from '@supabase/supabase-js'
import JdMatchScore from '@/components/resume/JdMatchScore'
import KeywordGap from '@/components/resume/KeywordGap'


export default function PreviewPage() {
  const searchParams = useSearchParams()
  const isRegenerated = searchParams.get('regenerated')==='true'
  const router = useRouter()
  const supabase = createClient()
  const resumeId = searchParams.get('id')

  const [resume, setResume] = useState<ResumeRowV2 | null>(null)
  const [user, setUser] = useState<User>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  

  async function loadData() {
    try {
      // ─── Get current user ───
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push(`/login?next=/preview?id=${resumeId}`)
        return
      }
      setUser(session.user)

      // ─── Load resume ───
      const { data, error: fetchError } = await supabase
        .from('resumes')
        .select('*')
        .eq('id', resumeId)
        .eq('user_id', session.user.id)
        .single()

      if (fetchError || !data) {
        setError('Resume not found. It may have been deleted or you may not have access.')
        return
      }

      setResume(data as ResumeRowV2)
    } catch (err: any) {
      setError(err.message || 'Failed to load resume')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    if (!resumeId) {
      router.push('/generate')
      return
    }
    loadData()
  }, [resumeId])

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <LoadingSpinner message="Loading your resume..." />
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/generate')}
              className="text-indigo-600 underline text-sm"
            >
              Generate a new resume
            </button>
          </div>
        </div>
      </>
    )
  }

  if (!resume || !resume.resume_json) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <LoadingSpinner message="Still generating your resume..." />
        </div>
      </>
    )
  }

  const resumeJson = resume.resume_json as ResumeJSON
  const isPaid = resume.status === 'paid'
  const atsScore = resume.ats_score || 0
  const scoreInfo = getScoreLabel(atsScore)

  return (
    <>
      <Navbar />
      {isRegenerated && (
      <div
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white"
          style={{ background: '#059669' }}
        >
          ✅ Resume regenerated successfully!
        </div>
      )}
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              {isPaid ? '✅ Resume ready to download' : '🎉 Your resume is generated!'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {isPaid
                ? 'Download your PDF from the panel on the right'
                : 'Pay ₹49 to unlock and download your ATS-optimised PDF'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

            {/* Left: Preview (3/5 width on desktop) */}
            <div className="lg:col-span-3">
              <BlurredPreview
                resumeData={resumeJson}
                isPaid={isPaid}
                atsScore={atsScore}
              />
            </div>

            {/* Right: Payment / Download card (2/5 width on desktop) */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sticky top-20">


                {/* JD Match Score — only shown if JD was provided */}
                {resume.jd_text && resume.jd_match_score > 0 && (
                  <JdMatchScore
                    score={resume.jd_match_score}
                    reason={resume.jd_match_reason || ''}
                  />
                )}

                {/* Keyword Gap — only shown if JD was provided */}
                {resume.jd_text && (
                  <KeywordGap
                    present={resume.keywords_present || []}
                    missing={resume.keywords_missing || []}
                  />
                )}
                {/* ATS Score */}
                <div className="flex items-center gap-3 mb-5 p-3 bg-gray-50 rounded-xl">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ backgroundColor: scoreInfo.color }}
                  >
                    {atsScore}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">
                      ATS Score: {scoreInfo.label}
                    </p>
                    <p className="text-xs text-gray-500">{scoreInfo.description}</p>
                  </div>
                </div>

                {!isPaid ? (
                  <>
                    {/* What's included */}
                    <div className="mb-5">
                      <p className="text-sm font-semibold text-gray-800 mb-3">
                        What you get for ₹49:
                      </p>
                      <ul className="space-y-2">
                        {[
                          'ATS-optimised resume PDF',
                          'Tailored cover letter PDF',
                          'Saved to dashboard forever',
                          'Re-download anytime',
                          'Edit & regenerate (coming soon)',
                        ].map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="text-green-500 font-bold">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-5">
                      <span className="text-3xl font-bold text-gray-900">₹49</span>
                      <span className="text-sm text-gray-400 line-through">₹499</span>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        90% off
                      </span>
                    </div>

                    {/* Payment button */}
                    <PaymentButton
                      resumeId={resume.id}
                      userName={resumeJson.name}
                      userEmail={user?.email || resumeJson.email}
                      userPhone={resumeJson.phone}
                    />

                    <p className="text-xs text-gray-400 text-center mt-3">
                      One-time payment. No subscription.
                    </p>
                  </>
                ) : (
                  <>
                    {/* Download buttons — shown after payment */}
                    <div className="space-y-3">
                      <DownloadButton
                        resumeId={resume.id}
                        type="resume"
                        label="Download Resume PDF"
                        icon="📄"
                      />
                      <DownloadButton
                        resumeId={resume.id}
                        type="cover_letter"
                        label="Download Cover Letter PDF"
                        icon="✉️"
                      />
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => router.push('/dashboard')}
                        className="w-full text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        View all my resumes →
                      </button>
                    </div>

                    <div className="mt-3">
                      <button
                        onClick={() => router.push('/generate')}
                        className="w-full text-sm text-gray-500 hover:text-gray-700"
                      >
                        Generate another resume
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

// ─────────────────────────────────────────────
// Download button component (inline — only used on this page)
// ─────────────────────────────────────────────
function DownloadButton({
  resumeId,
  type,
  label,
  icon,
}: {
  resumeId: string
  type: 'resume' | 'cover_letter'
  label: string
  icon: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleDownload = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId, type }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Download failed')
      }

      // Get filename from Content-Disposition header
      const disposition = res.headers.get('Content-Disposition')
      const filenameMatch = disposition?.match(/filename="(.+)"/)
      const filename = filenameMatch?.[1] || `${type}.pdf`

      // Trigger browser download
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

    } catch (err: any) {
      setError(err.message || 'Download failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-60 text-sm"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Generating PDF...
          </>
        ) : (
          <>{icon} {label}</>
        )}
      </button>
      {error && <p className="text-xs text-red-600 mt-1 text-center">{error}</p>}
    </div>
  )
}