'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import Navbar from '@/components/ui/Navbar'
import { ResumeJSON } from '../../../types/resume'

export default function SuccessPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  const resumeId = searchParams.get('id')
  const [resumeName, setResumeName] = useState('')
  const [targetRole, setTargetRole] = useState('')

  useEffect(() => {
    if (!resumeId) return
    supabase
      .from('resumes')
      .select('resume_json, target_role')
      .eq('id', resumeId)
      .single()
      .then(({ data }) => {
        if (data?.resume_json) {
          setResumeName((data.resume_json as ResumeJSON).name || '')
        }
        if (data?.target_role) setTargetRole(data.target_role)
      })
  }, [resumeId])

  const shareText = `Just generated my ATS-optimised resume for ${targetRole} using ResumeAI — took 30 seconds and costs only ₹49! Try it: ${typeof window !== 'undefined' ? window.location.origin : ''}`

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center">

          {/* Success animation */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
            ✅
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Payment successful!
          </h1>
          <p className="text-gray-600 mb-1">
            {resumeName && `${resumeName}'s resume is ready.`}
          </p>
          {targetRole && (
            <p className="text-sm text-indigo-600 font-medium mb-6">
              Optimised for: {targetRole}
            </p>
          )}

          {/* Action buttons */}
          <div className="space-y-3 mb-8">
            <Link
              href={`/preview?id=${resumeId}`}
              className="block w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              📄 Download Resume & Cover Letter
            </Link>
            <Link
              href="/dashboard"
              className="block w-full border border-gray-300 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              View all my resumes
            </Link>
            <Link
              href="/generate"
              className="block w-full text-sm text-gray-500 hover:text-gray-700 py-2"
            >
              Generate another resume
            </Link>
          </div>

          {/* Share card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-sm font-semibold text-gray-800 mb-3">
              🤝 Help your batchmates too
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Share with your college WhatsApp group — placement season mein sabko kaam aayega
            </p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
            >
              <span>💬</span> Share on WhatsApp
            </a>
          </div>
        </div>
      </main>
    </>
  )
}