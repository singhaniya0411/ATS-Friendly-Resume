'use client'
import { Education } from '@/../types/resume'

interface Props {
  data: Education[]
  onChange: (index: number, updates: Partial<Education>) => void
  onAdd: () => void
  onRemove: (index: number) => void
}

const DEGREES = ['B.Tech', 'B.E.', 'BCA', 'B.Sc', 'MCA', 'M.Tech', 'M.Sc', 'MBA', 'Other']
const YEARS = Array.from({ length: 12 }, (_, i) => (2018 + i).toString())

export default function Step2Education({ data, onChange, onAdd, onRemove }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Education</h2>
        <p className="text-sm text-gray-500 mt-1">Add your college degree. Most students have one entry.</p>
      </div>

      {data.map((edu, index) => (
        <div key={index} className="border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">
              Degree {index + 1}
            </span>
            {data.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>

          {/* Degree + Branch */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Degree <span className="text-red-500">*</span>
              </label>
              <select
                value={edu.degree}
                onChange={e => onChange(index, { degree: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white text-gray-500"
              >
                {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Branch / Specialisation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={edu.branch}
                onChange={e => onChange(index, { branch: e.target.value })}
                placeholder="Computer Science"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
              />
            </div>
          </div>

          {/* College */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              College / Institute Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={edu.college}
              onChange={e => onChange(index, { college: e.target.value })}
              placeholder="Delhi Technological University"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
            />
          </div>

          {/* Start Year + End Year + CGPA */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Year</label>
              <select
                value={edu.startYear}
                onChange={e => onChange(index, { startYear: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white text-gray-500"
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Year</label>
              <select
                value={edu.endYear}
                onChange={e => onChange(index, { endYear: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-gray-500 bg-white"
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CGPA / % <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={edu.cgpa}
                onChange={e => onChange(index, { cgpa: e.target.value })}
                placeholder="8.4"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none text-gray-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>
      ))}

      {data.length < 2 && (
        <button
          type="button"
          onClick={onAdd}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
        >
          + Add another degree (e.g. 12th / Diploma)
        </button>
      )}
    </div>
  )
}