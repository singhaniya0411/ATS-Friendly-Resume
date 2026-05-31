'use client'
import { Project } from '@/../types/resume'

interface Props {
  data: Project[]
  onChange: (index: number, updates: Partial<Project>) => void
  onAdd: () => void
  onRemove: (index: number) => void
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = Array.from({ length: 8 }, (_, i) => (2018 + i).toString())

export default function Step4Projects({ data, onChange, onAdd, onRemove }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Projects</h2>
        <p className="text-sm text-gray-500 mt-1">
          Add 2–3 of your best projects. Don&apos;t worry about perfect wording — AI will improve your descriptions.
        </p>
      </div>

      {data.map((project, index) => (
        <div key={index} className="border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-800">
              Project {index + 1}
              {index === 0 && <span className="ml-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Best project first</span>}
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

          {/* Project Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={project.name}
              onChange={e => onChange(index, { name: e.target.value })}
              placeholder="E-Commerce Platform"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
            />
          </div>

          {/* Tech Stack + Date */}
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tech Stack <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={project.tech}
                onChange={e => onChange(index, { tech: e.target.value })}
                placeholder="React.js, Node.js, MongoDB"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Month & Year</label>
              <div className="flex gap-1">
                <select
                  value={project.date.split(' ')[0] || 'Jan'}
                  onChange={e => {
                    const year = project.date.split(' ')[1] || '2024'
                    onChange(index, { date: `${e.target.value} ${year}` })
                  }}
                  className="flex-1 border border-gray-300 rounded-lg px-2 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white text-gray-500"
                >
                  {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select
                  value={project.date.split(' ')[1] || '2024'}
                  onChange={e => {
                    const month = project.date.split(' ')[0] || 'Jan'
                    onChange(index, { date: `${month} ${e.target.value}` })
                  }}
                  className="flex-1 border border-gray-300 rounded-lg px-2 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white text-gray-500"
                >
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* GitHub Link */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              GitHub / Live Link <span className="text-gray-400 font-normal">(optional but recommended)</span>
            </label>
            <input
              type="url"
              value={project.link}
              onChange={e => onChange(index, { link: e.target.value })}
              placeholder="github.com/yourname/project"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-500"
            />
          </div>

          {/* Bullet 1 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              What did you build? <span className="text-red-500">*</span>
            </label>
            <textarea
              value={project.bullet1}
              onChange={e => onChange(index, { bullet1: e.target.value })}
              placeholder="Describe what you built — the main feature, technologies used, and how many users/requests it handled"
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none text-gray-500"
            />
            <p className="mt-1 text-xs text-gray-400">Don&apos;t worry about perfect wording — AI will rewrite this with strong action verbs</p>
          </div>

          {/* Bullet 2 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              What was the result or impact? <span className="text-red-500">*</span>
            </label>
            <textarea
              value={project.bullet2}
              onChange={e => onChange(index, { bullet2: e.target.value })}
              placeholder="e.g. It handled 50 users, reduced loading time, improved performance, got good feedback etc."
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none text-gray-500"
            />
          </div>
        </div>
      ))}

      {data.length < 3 && (
        <button
          type="button"
          onClick={onAdd}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
        >
          + Add another project (max 3)
        </button>
      )}
    </div>
  )
}