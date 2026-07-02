'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ResumeRow, ResumeJSON } from '@/../types/resume'
import { getScoreLabel } from '@/lib/atsScore'
import Navbar from '@/components/ui/Navbar'
import Link from 'next/link'

// ─────────────────────────────────────────────
// Resume card component
// ─────────────────────────────────────────────
function ResumeCard({
  resume,
  onDownload,
}: {
  resume: ResumeRow
  onDownload: (id: string, type: 'resume' | 'cover_letter') => void
}) {
  const resumeJson = resume.resume_json as ResumeJSON | null
  const scoreInfo = getScoreLabel(resume.ats_score || 0)
  const isPaid = resume.status === 'paid'
  const isGenerated = resume.status === 'generated' || isPaid

  const createdAt = new Date(resume.created_at)
  const timeAgo = getTimeAgo(createdAt)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-indigo-200 hover:shadow-sm transition-all">

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm truncate">
            {resumeJson?.name || 'Resume'}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5 truncate">
            {resume.target_role || 'No role specified'}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">{timeAgo}</p>
        </div>

        {/* Status badge */}
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${
          isPaid
            ? 'bg-green-100 text-green-700'
            : isGenerated
            ? 'bg-amber-100 text-amber-700'
            : 'bg-gray-100 text-gray-500'
        }`}>
          {isPaid ? '✓ Paid' : isGenerated ? 'Preview only' : 'Generating...'}
        </span>
      </div>

      {/* ATS Score */}
      {isGenerated && (
        <div className="flex items-center gap-2 mb-4 p-2.5 bg-gray-50 rounded-xl">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ backgroundColor: scoreInfo.color }}
          >
            {resume.ats_score || 0}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-800">
              ATS Score: {scoreInfo.label}
            </p>
            <p className="text-xs text-gray-400">{scoreInfo.description}</p>
          </div>
        </div>
      )}

      {isGenerated && (resume as any).jd_match_score > 0 && (
        <div
          className="flex items-center gap-2 mb-3 px-2.5 py-1.5 rounded-lg text-xs"
          style={{ background: '#dcfce7', color: '#166534' }}
        >
          <span>🎯</span>
          <span className="font-medium">
            JD Match: {(resume as any).jd_match_score}%
          </span>
        </div>
      )}


      {/* Action buttons */}
      <div className="space-y-2">
        {isPaid ? (
          <>
            <button
              onClick={() => onDownload(resume.id, 'resume')}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-xl transition-colors"
            >
              📄 Download Resume PDF
            </button>
            <button
              onClick={() => onDownload(resume.id, 'cover_letter')}
              className="w-full flex items-center justify-center gap-2 border border-gray-300 text-gray-700 text-sm font-medium py-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              ✉️ Download Cover Letter
            </button>
          </>
        ) : isGenerated ? (
          <Link
            href={`/preview?id=${resume.id}`}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-xl transition-colors"
          >
            🔓 Unlock for ₹49
          </Link>
        ) : (
          <div className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-400 text-sm py-2 rounded-xl cursor-not-allowed">
            <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            Generating...
          </div>
        )}

        {/* View preview link */}
        {isGenerated && (
          <Link
            href={`/preview?id=${resume.id}`}
            className="block text-center text-xs text-indigo-500 hover:text-indigo-700 pt-1"
          >
            View preview →
          </Link>
        )}
      </div>

      {isPaid && (
      <Link
        href={`/edit/${resume.id}`}
        className="w-full flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition-colors border mt-1"
        style={{ borderColor: '#e2e8f0', color: '#4f46e5', background: '#eef2ff' }}
      >
        ✏️ Edit &amp; Regenerate
      </Link>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// Main Dashboard Page
// ─────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [resumes, setResumes] = useState<ResumeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  

  

  useEffect(() => {
    let mounted= true;
    async function loadDashboard() {
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      router.push('/login?next=/dashboard')
      return
    }

    setUserName(
      session.user.user_metadata?.full_name ||
      session.user.email?.split('@')[0] ||
      'there'
    )

    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    if(!mounted) return

    if (!error && data) {
      setResumes(data as ResumeRow[])
    }

    setLoading(false)
  }
    loadDashboard()

    return ()=>{
      mounted=false;
    }
  }, [router,supabase])

  async function handleDownload(resumeId: string, type: 'resume' | 'cover_letter') {
    setDownloadingId(`${resumeId}-${type}`)
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId, type }),
      })

      if (!res.ok) {
        const data = await res.json()
        alert(data.error || 'Download failed')
        return
      }

      const disposition = res.headers.get('Content-Disposition')
      const filenameMatch = disposition?.match(/filename="(.+)"/)
      const filename = filenameMatch?.[1] || `${type}.pdf`

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setDownloadingId(null)
    }
  }

  const paidCount = resumes.filter(r => r.status === 'paid').length
  const generatedCount = resumes.filter(r =>
    r.status === 'generated' || r.status === 'paid'
  ).length

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back{userName ? `, ${userName.split(' ')[0]}` : ''}! 👋
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                {resumes.length === 0
                  ? 'No resumes yet — generate your first one'
                  : `${paidCount} downloaded · ${generatedCount} generated`
                }
              </p>
            </div>
            <Link
              href="/generate"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors text-sm self-start sm:self-auto"
            >
              ✨ Generate new resume
            </Link>
          </div>

          {/* Stats strip */}
          {resumes.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Total generated', value: resumes.length },
                { label: 'Downloaded', value: paidCount },
                {
                  label: 'Avg ATS score',
                  value: resumes.length > 0
                    ? Math.round(resumes.reduce((sum, r) => sum + (r.ats_score || 0), 0) / resumes.length)
                    : 0
                },
              ].map((stat, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Empty state */}
          {!loading && resumes.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
              <div className="text-5xl mb-4">📄</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No resumes yet
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Generate your first ATS-optimised resume in 30 seconds
              </p>
              <Link
                href="/generate"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors"
              >
                ✨ Generate my resume
              </Link>
            </div>
          )}

          {/* Resume grid */}
          {!loading && resumes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {resumes.map(resume => (
                <ResumeCard
                  key={resume.id}
                  resume={resume}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          )}

          

          {/* Upsell banner — shown when user has free resumes */}
          {!loading && resumes.some(r => r.status === 'generated') && (
            <div className="mt-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-base">
                    Upgrade to Pro — ₹199/month
                  </p>
                  <p className="text-sm text-indigo-200 mt-0.5">
                    Unlimited resumes · 3 templates · LinkedIn bio generator
                  </p>
                </div>
                <button className="flex-shrink-0 bg-white text-indigo-600 font-semibold px-5 py-2 rounded-xl hover:bg-indigo-50 transition-colors text-sm">
                  Coming soon
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

// ─── Time ago helper ───
function getTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}