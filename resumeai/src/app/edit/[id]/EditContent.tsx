'use client'
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { createClient } from '@/lib/supabase/client'
import { FormData } from "../../../../types/resume"
import Navbar from "@/components/ui/Navbar"
import ResumeForm from "@/components/form/ResumeForm"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function EditContent() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()

  const [initialData, setInitialData] = useState<FormData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [freeRegensLeft, setFreeRegensLeft] = useState(3)

  useEffect(() => {
    async function loadResume() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push(`/login?next=/edit/${id}`)
        return
      }

      const { data, error: fetchError } = await supabase
        .from('resumes')
        .select('form_data, status, target_role, regen_count')
        .eq('id', id)
        .eq('user_id', session.user.id)
        .single()

      if (fetchError || !data) {       // ← null check BEFORE accessing data
        setError('Resume not found.')
        setLoading(false)
        return
      }

      if (data.status !== 'paid') {
        setError('Please unlock this resume first before editing.')
        setLoading(false)
        return
      }

      // ← safe to access data here because null check passed above
      const regenCount = data.regen_count || 0
      setFreeRegensLeft(Math.max(0, 3 - regenCount))
      setInitialData(data.form_data as FormData)
      setLoading(false)
    }

    loadResume()
  }, [id])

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
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-indigo-600 underline text-sm"
            >
              Back to dashboard
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-10 px-4">
        <div className="max-w-xl mx-auto mb-8 text-center">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium mb-3"
            style={{ background: '#fef3c7', color: '#92400e' }}
          >
            ✏️ Edit mode — your previous version is saved
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Edit and regenerate
          </h1>

          <p className="text-gray-500 text-sm">
            Update any details then click regenerate. Your existing paid PDF stays available.
          </p>

          {/* Regen counter — now works because freeRegensLeft is component state */}
          {freeRegensLeft > 0 ? (
            <p className="text-xs text-center mt-2" style={{ color: '#6b7280' }}>
              {freeRegensLeft} free regeneration{freeRegensLeft !== 1 ? 's ' : ''} remaining
              &nbsp;·&nbsp; JD changes are always free
            </p>
          ) : (
            <p className="text-xs text-center mt-2" style={{ color: '#d97706' }}>
              Free regenerations used · JD-only changes are still free
            </p>
          )}
        </div>

        <ResumeForm
          initialData={initialData || undefined}
          resumeId={id}
          mode="regenerate"
        />
      </main>
    </>
  )
}