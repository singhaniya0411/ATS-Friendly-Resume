'use client'
import { TargetInfo } from '@/../types/resume'

interface Props {
  data: TargetInfo
  onChange: (updates: Partial<TargetInfo>) => void
}

const ROLES = [
  'Software Development Engineer (SDE)',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'Machine Learning Engineer',
  'DevOps Engineer',
  'Android Developer',
  'iOS Developer',
  'QA / Test Engineer',
  'Product Manager',
  'Business Analyst',
]

const COMPANY_TYPES = [
  { id: 'product', label: 'Product Companies', desc: 'Flipkart, Swiggy, CRED, Zepto, etc.' },
  { id: 'service', label: 'Service Companies', desc: 'TCS, Infosys, Wipro, Accenture' },
  { id: 'startup', label: 'Startups', desc: 'Early stage, Series A/B' },
  { id: 'mnc', label: 'MNCs', desc: 'Google, Microsoft, Amazon, Meta' },
  { id: 'psu', label: 'PSU / Government', desc: 'DRDO, ISRO, BHEL' },
]

const EXPERIENCE_LEVELS = ['Fresher (0 years)', '0–1 year', '1–2 years', '2+ years']

export default function Step5Target({ data, onChange }: Props) {
  const toggleCompanyType = (id: string) => {
    const current = data.companyType || []
    const updated = current.includes(id)
      ? current.filter(t => t !== id)
      : [...current, id]
    onChange({ companyType: updated })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Target Role</h2>
        <p className="text-sm text-gray-500 mt-1">
          This helps the AI use the right keywords in your resume.
        </p>
      </div>

      {/* Target Role */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          What role are you applying for? <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.role}
          onChange={e => onChange({ role: e.target.value })}
          placeholder="Software Development Engineer"
          list="role-suggestions"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
        />
        <datalist id="role-suggestions">
          {ROLES.map(r => <option key={r} value={r} />)}
        </datalist>
      </div>

      {/* Company Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What type of company? <span className="text-gray-400 font-normal">(select all that apply)</span>
        </label>
        <div className="space-y-2">
          {COMPANY_TYPES.map(type => (
            <label
              key={type.id}
              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                data.companyType?.includes(type.id)
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              <input
                type="checkbox"
                checked={data.companyType?.includes(type.id) || false}
                onChange={() => toggleCompanyType(type.id)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-800">{type.label}</span>
                <span className="text-xs text-gray-500 ml-2">{type.desc}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Experience Level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
        <select
          value={data.experience}
          onChange={e => onChange({ experience: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white text-gray-500"
        >
          {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Specific company */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Applying to a specific company? <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={data.specificCompany}
          onChange={e => onChange({ specificCompany: e.target.value })}
          placeholder="e.g. Flipkart, Zepto, Juspay..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
        />
        <p className="mt-1 text-xs text-gray-400">AI will include that company&apos;s relevant keywords</p>
      </div>

      {/* About yourself */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Anything else the AI should know? <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={data.about}
          onChange={e => onChange({ about: e.target.value.slice(0, 300) })}
          placeholder="e.g. Won college hackathon 2024, 5-star on HackerRank, contributed to open source..."
          rows={3}
          maxLength={300}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none text-gray-500"
        />
        <p className="mt-1 text-xs text-gray-400">{data.about.length}/300 characters</p>
      </div>
    </div>
  )
}