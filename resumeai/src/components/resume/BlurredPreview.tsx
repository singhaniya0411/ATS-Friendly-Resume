'use client'
import { ResumeJSON } from '@/../types/resume'

interface Props {
  resumeData: ResumeJSON
  isPaid: boolean
  atsScore: number
}

export default function BlurredPreview({ resumeData, isPaid, atsScore }: Props) {
  return (
    <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Resume preview */}
      <div className="p-8 font-sans" style={{ minHeight: '600px' }}>
        {/* Header — always visible */}
        <div className="text-center mb-4 pb-4 border-b-2 border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900">{resumeData.name}</h2>
          <p className="text-sm text-gray-600 mt-1">
            {[resumeData.email, resumeData.phone].filter(Boolean).join(' · ')}
          </p>
          {(resumeData.linkedin || resumeData.github) && (
            <p className="text-sm text-blue-600 mt-0.5">
              {[resumeData.linkedin, resumeData.github].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        {/* Summary — visible */}
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-800 mb-2">
            Professional Summary
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            {resumeData.summary}
          </p>
        </div>

        {/* Education — first section blurred if not paid */}
        <div className={`mb-4 ${!isPaid ? 'relative' : ''}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-800 mb-2 border-t border-gray-800 pt-2">
            Education
          </h3>
          <div className={!isPaid ? 'blur-sm select-none pointer-events-none' : ''}>
            {resumeData.education?.map((edu, i) => (
              <div key={i}>
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-gray-700">{edu.degree} in {edu.branch}</span>
                  <span className="text-xs text-gray-500">{edu.years}</span>
                </div>
                <p className="text-sm text-gray-600">{edu.college}</p>
                <p className="text-xs text-gray-500">CGPA: {edu.cgpa}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Everything below — blurred if not paid */}
        {!isPaid && (
          <div className="blur-sm select-none pointer-events-none space-y-4">
            {/* Skills */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2 border-t border-gray-800 pt-2">
                Technical Skills
              </h3>
              {resumeData.skillGroups?.map((g, i) => (
                <p key={i} className="text-sm">
                  <span className="font-semibold">{g.category}: </span>
                  {g.items.join(', ')}
                </p>
              ))}
            </div>

            {/* Projects */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2 border-t border-gray-800 pt-2">
                Projects
              </h3>
              {resumeData.projects?.map((p, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-semibold">{p.name}</span>
                    <span className="text-xs text-gray-500">{p.date}</span>
                  </div>
                  <p className="text-xs text-gray-500">{p.tech}</p>
                  {p.bullets?.map((b, j) => (
                    <p key={j} className="text-sm pl-3">• {b}</p>
                  ))}
                </div>
              ))}
            </div>

            {/* Achievements */}
            {resumeData.achievements?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-2 border-t border-gray-800 pt-2 text-gray-600">
                  Achievements
                </h3>
                {resumeData.achievements.map((a, i) => (
                  <p key={i} className="text-sm pl-3">• {a}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Full unblurred content if paid */}
        {isPaid && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2 border-t border-gray-800 pt-2 text-gray-800">
                Technical Skills
              </h3>
              {resumeData.skillGroups?.map((g, i) => (
                <p key={i} className="text-sm text-gray-700">
                  <span className="font-semibold text-gray-700">{g.category}: </span>
                  {g.items.join(', ')}
                </p>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-2 border-t border-gray-800 pt-2 text-gray-800">
                Projects
              </h3>
              {resumeData.projects?.map((p, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-semibold text-gray-700">{p.name}</span>
                    <span className="text-xs text-gray-600">{p.date}</span>
                  </div>
                  {p.bullets?.map((b, j) => (
                    <p key={j} className="text-sm pl-3 text-gray-700">• {b}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Paywall overlay — shown only if not paid */}
      {!isPaid && (
        <div className="absolute bottom-0 left-0 right-0 h-72 bg-gradient-to-t from-white via-white/95 to-transparent flex flex-col items-center justify-end pb-6 px-4">
          <div className="text-center">
            <div className="text-2xl mb-1">🔒</div>
            <p className="font-semibold text-gray-900 text-sm">Your resume is ready</p>
            <p className="text-xs text-gray-500 mt-1">Pay ₹49 to download the full PDF</p>
          </div>
        </div>
      )}
    </div>
  )
}