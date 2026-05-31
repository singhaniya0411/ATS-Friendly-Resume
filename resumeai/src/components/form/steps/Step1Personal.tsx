'use client'
import { PersonalInfo } from '@/../types/resume'

interface Props {
  data: PersonalInfo
  onChange: (updates: Partial<PersonalInfo>) => void
}

export default function Step1Personal({ data, onChange }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
        <p className="text-sm text-gray-500 mt-1">This goes at the top of your resume.</p>
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.name}
          onChange={e => onChange({ name: e.target.value })}
          placeholder="Arjun Sharma"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-black"
          required
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          value={data.email}
          onChange={e => onChange({ email: e.target.value })}
          placeholder="arjun@gmail.com"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-black"
          required
        />
        <p className="mt-1 text-xs text-gray-400">Your resume PDF will also be sent here</p>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          <span className="flex items-center px-3 border border-gray-300 rounded-lg bg-gray-50 text-sm text-gray-900">
            +91
          </span>
          <input
            type="tel"
            value={data.phone.replace('+91', '').replace(/\s/g, '')}
            onChange={e => onChange({ phone: `+91 ${e.target.value.replace(/\D/g, '').slice(0, 10)}` })}
            placeholder="98765 43210"
            maxLength={10}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-gray-900"
          />
        </div>
      </div>

      {/* LinkedIn */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          LinkedIn Profile <span className="text-gray-400 font-normal">(recommended)</span>
        </label>
        <div className="flex">
          <span className="flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-sm text-gray-500">
            linkedin.com/in/
          </span>
          <input
            type="text"
            value={data.linkedin.replace(/.*linkedin\.com\/in\//i, '')}
            onChange={e => onChange({ linkedin: `linkedin.com/in/${e.target.value}` })}
            placeholder="yourname"
            className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-gray-500"
          />
        </div>
      </div>

      {/* GitHub */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          GitHub Profile <span className="text-gray-400 font-normal">(recommended for CS students)</span>
        </label>
        <div className="flex">
          <span className="flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-sm text-gray-500">
            github.com/
          </span>
          <input
            type="text"
            value={data.github.replace(/.*github\.com\//i, '')}
            onChange={e => onChange({ github: `github.com/${e.target.value}` })}
            placeholder="yourhandle"
            className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-gray-500"
          />
        </div>
      </div>

      {/* Portfolio */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Portfolio / Personal Website <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="url"
          value={data.portfolio}
          onChange={e => onChange({ portfolio: e.target.value })}
          placeholder="yourname.vercel.app"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-gray-500"
        />
      </div>
    </div>
  )
}