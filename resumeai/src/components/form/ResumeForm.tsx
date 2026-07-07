'use client'
import { useState,useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useResumeForm } from '@/hooks/useResumeForm'
import { createClient } from '@/lib/supabase/client'
import ProgressBar from './ProgressBar'
import Step1Personal from './steps/Step1Personal'
import Step2Education from './steps/Step2Education'
import Step3Skills from './steps/Step3Skills'
import Step4Projects from './steps/Step4Project'
import Step5Target from './steps/Step5Target'
import { FormData } from '../../../types/resume'
import LoadingSpinner from '@/components/ui/LoadingSpinner'



interface ResumeFormProps{
  initialData?:FormData
  resumeId?:string
  mode?:'generate' | 'regenerate'
}

// ─── Validation per step ───
function validateStep(step: number, formData: any): string | null {
  if (step === 1) {
    if (!formData.personal.name.trim()) return 'Please enter your full name'
    if (!formData.personal.email.trim()) return 'Please enter your email address'
    if (!formData.personal.email.includes('@')) return 'Please enter a valid email address'
    if (!formData.personal.phone.trim()) return 'Please enter your phone number'
    return null
  }
  if (step === 2) {
    for (const edu of formData.education) {
      if (!edu.branch.trim()) return 'Please enter your branch / specialisation'
      if (!edu.college.trim()) return 'Please enter your college name'
      if (!edu.cgpa.trim()) return 'Please enter your CGPA or percentage'
    }
    return null
  }
  if (step === 3) {
    const total = formData.skills.languages.length + formData.skills.frontend.length +
      formData.skills.backend.length + formData.skills.tools.length
    if (total < 3) return 'Please add at least 3 skills total'
    return null
  }
  if (step === 4) {
    for (const project of formData.projects) {
      if (!project.name.trim()) return 'Please enter a project name'
      if (!project.tech.trim()) return 'Please enter the tech stack'
      if (!project.bullet1.trim()) return 'Please describe what you built'
      if (!project.bullet2.trim()) return 'Please describe the result or impact'
    }
    return null
  }
  if (step === 5) {
    if (!formData.target.role.trim()) return 'Please enter your target role'
    return null
  }
  return null
}

// ─── Generation loading messages ───
const LOADING_MESSAGES = [
  'Reading your profile...',
  'Crafting powerful bullet points...',
  'Optimising for ATS systems...',
  'Writing your cover letter...',
  'Polishing your summary...',
  'Almost done...',
]

export default function ResumeForm(
  {
    initialData,
    resumeId:existingResumeId,
    mode = 'generate',
  }:ResumeFormProps
) {
  const router = useRouter()
  const supabase = createClient()
  const form = useResumeForm()


  useEffect(() => {
    if (initialData && form.isLoaded) {
      form.updatePersonal(initialData.personal)
      initialData.education.forEach((edu, i) => {
        if (i === 0) {
          form.updateEducation(0, edu)
        } else {
          form.addEducation()
          setTimeout(() => form.updateEducation(i, edu), 50)
        }
      })
      form.updateSkill('languages', initialData.skills.languages)
      form.updateSkill('frontend', initialData.skills.frontend)
      form.updateSkill('backend', initialData.skills.backend)
      form.updateSkill('tools', initialData.skills.tools)
      form.updateSkill('aiml', initialData.skills.aiml)
      form.updateSkill('framework', initialData.skills.framework)
      form.updateSkill('vector_databases', initialData.skills.vector_databases)

      initialData.projects.forEach((proj, i) => {
        if (i === 0) {
          form.updateProject(0, proj)
        } else {
          form.addProject()
          setTimeout(() => form.updateProject(i, proj), 50)
        }
      })
      form.updateTarget(initialData.target)
    }
  }, [initialData, form.isLoaded])

  const [error, setError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0])

  

  // Rotate loading messages
  const startLoadingMessages = () => {
    let i = 0
    const interval = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length
      setLoadingMessage(LOADING_MESSAGES[i])
    }, 4000)
    return interval
  }

  // ─── Next step with validation ───
  const handleNext = () => {
    const validationError = validateStep(form.currentStep, form.formData)
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    form.nextStep()
  }

  // ─── Submit — create DB row then call AI ───
  const handleSubmit = async () => {
  const validationError = validateStep(5, form.formData)
  if (validationError) { setError(validationError); return }
  setError('')
  setIsGenerating(true)
  const interval = startLoadingMessages()

  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login?next=/generate')
      return
    }

    // ─── REGENERATE MODE: use existing resume ID ───
  if (mode === 'regenerate' && existingResumeId) {
    const response = await fetch('/api/regenerate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formData: form.formData,
        resumeId: existingResumeId,
      }),
    })
    const result = await response.json()

    if (!response.ok || !result.success) {
      if (result.code === 'REGEN_LIMIT') {
        setError(
          'You have used your 3 free regenerations for this resume. To regenerate with new profile data, please generate a fresh resume for ₹49. JD and role changes are always free.'
        )
      } else {
        setError(result.error || 'Regeneration failed')
      }
      clearInterval(interval)
      setIsGenerating(false)
      return
    }

    clearInterval(interval)
    form.resetForm()
    router.push(`/preview?id=${existingResumeId}&regenerated=true`)
    return   // ← ADD THIS
  }

    // ─── GENERATE MODE: create new DB row ───
    const { data: resumeRow, error: insertError } = await supabase
      .from('resumes')
      .insert({
        user_id: session.user.id,
        form_data: form.formData,
        target_role: form.formData.target.role,
        status: 'pending',
      })
      .select('id')
      .single()

    if (insertError || !resumeRow) {
      throw new Error('Failed to create resume record.')
    }

    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formData: form.formData,
        resumeId: resumeRow.id,
      }),
    })

    const result = await response.json()
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'AI generation failed.')
    }

    clearInterval(interval)
    form.resetForm()
    router.push(`/preview?id=${resumeRow.id}`)

  } catch (err: any) {
    clearInterval(interval)
    setError(err.message || 'Something went wrong.')
    setIsGenerating(false)
  }
}

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────


  if (isGenerating) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner message={loadingMessage} />
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto">
      <ProgressBar
        currentStep={form.currentStep}
        totalSteps={5}
        onStepClick={form.goToStep}
      />

      {/* Step content */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
        {form.currentStep === 1 && (
          <Step1Personal data={form.formData.personal} onChange={form.updatePersonal} />
        )}
        {form.currentStep === 2 && (
          <Step2Education
            data={form.formData.education}
            onChange={form.updateEducation}
            onAdd={form.addEducation}
            onRemove={form.removeEducation}
          />
        )}
        {form.currentStep === 3 && (
          <Step3Skills
            data={form.formData.skills}
            onChange={form.updateSkill}
          />
        )}
        {form.currentStep === 4 && (
          <Step4Projects
            data={form.formData.projects}
            onChange={form.updateProject}
            onAdd={form.addProject}
            onRemove={form.removeProject}
          />
        )}
        {form.currentStep === 5 && (
          <Step5Target data={form.formData.target} onChange={form.updateTarget} />
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={form.prevStep}
          disabled={form.currentStep === 1}
          className="px-6 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ← Back
        </button>

        {form.currentStep < 5 ? (
          <button
            type="button"
            onClick={handleNext}
            className="px-8 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            Next →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isGenerating}
            className="px-8 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm flex items-center gap-2"
          >
            {mode === 'regenerate'
              ? '🔄 Regenerate Resume'
              : '✨ Generate My Resume'}
          </button>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-4">
        Your data is saved automatically as you type
      </p>
    </div>
  )
}