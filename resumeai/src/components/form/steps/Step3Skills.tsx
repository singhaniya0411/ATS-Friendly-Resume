'use client'
import TagInput from '@/components/ui/TagInput'

interface SkillsData {
  languages: string[]
  frontend: string[]
  backend: string[]
  tools: string[]
}

interface Props {
  data: SkillsData
  onChange: (category: keyof SkillsData, items: string[]) => void
}

// Suggestions for autocomplete
const SUGGESTIONS = {
  languages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'Go', 'Rust', 'Kotlin', 'Swift', 'PHP', 'Ruby', 'R', 'MATLAB'],
  frontend: ['React.js', 'Next.js', 'Vue.js', 'Angular', 'Tailwind CSS', 'Bootstrap', 'HTML5', 'CSS3', 'Redux', 'jQuery', 'Sass/SCSS', 'Three.js'],
  backend: ['Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'REST APIs', 'GraphQL', 'gRPC', 'Microservices', 'Socket.io', 'Firebase'],
  tools: ['Git', 'GitHub', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Supabase', 'Vercel', 'Postman', 'Linux', 'VS Code', 'Figma', 'Jira'],
}

const SECTIONS = [
  { key: 'languages' as const, label: 'Programming Languages', tip: 'e.g. JavaScript, Python, Java' },
  { key: 'frontend' as const, label: 'Frontend Technologies', tip: 'e.g. React.js, Next.js, Tailwind CSS' },
  { key: 'backend' as const, label: 'Backend & APIs', tip: 'e.g. Node.js, Express.js, REST APIs' },
  { key: 'tools' as const, label: 'Databases, Tools & DevOps', tip: 'e.g. PostgreSQL, Git, Docker, AWS' },
]

export default function Step3Skills({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Technical Skills</h2>
        <p className="text-sm text-gray-500 mt-1">
          Add all technologies you know. Type and press <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">Enter</kbd> to add each skill.
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
        <p className="text-sm text-amber-800">
          💡 <strong>Important:</strong> Use exact names — <strong>React.js</strong> not ReactJS, <strong>Node.js</strong> not NodeJS. ATS systems match exact strings.
        </p>
      </div>

      {SECTIONS.map(section => (
        <div key={section.key}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {section.label}
          </label>
          <TagInput
            tags={data[section.key]}
            onChange={items => onChange(section.key, items)}
            placeholder={section.tip}
            suggestions={SUGGESTIONS[section.key]}
          />
        </div>
      ))}

      <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3">
        <p className="text-sm text-indigo-800">
          🎯 <strong>Tip:</strong> Add at least 5 skills per category. AI will group and sort them intelligently in your resume.
        </p>
      </div>
    </div>
  )
}