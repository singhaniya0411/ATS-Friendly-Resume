// TEMPORARY TEST PAGE — delete before launch
'use client'
import { useState } from 'react'

const testFormData = {
  personal: {
    name: "Arjun Sharma",
    email: "arjun@test.com",
    phone: "+91 98765 43210",
    linkedin: "linkedin.com/in/arjun",
    github: "github.com/arjun",
    portfolio: ""
  },
  education: [{
    degree: "B.Tech",
    branch: "Computer Science",
    college: "Delhi Technological University",
    university: "DTU",
    startYear: "2021",
    endYear: "2025",
    cgpa: "8.4"
  }],
  skills: {
    languages: ["JavaScript", "Python", "Java"],
    frontend: ["React.js", "Next.js", "Tailwind CSS"],
    backend: ["Node.js", "Express.js", "REST APIs"],
    tools: ["Git", "GitHub", "PostgreSQL", "MongoDB"]
  },
  projects: [
    {
      name: "E-commerce Platform",
      tech: "React.js, Node.js, MongoDB",
      link: "github.com/arjun/ecommerce",
      date: "Jan 2025",
      bullet1: "Built a full-stack e-commerce website with product listings, cart, and checkout",
      bullet2: "Added payment integration and it handled around 50 users during testing"
    },
    {
      name: "Chat Application",
      tech: "Socket.io, React.js, Express.js",
      link: "github.com/arjun/chat",
      date: "Oct 2024",
      bullet1: "Created a real-time chat app with rooms and private messaging",
      bullet2: "Supports multiple users simultaneously"
    }
  ],
  experience: [],
  target: {
    role: "Software Development Engineer",
    companyType: ["Product Companies", "Startups"],
    experience: "Fresher",
    specificCompany: "",
    about: "Won college hackathon in 2024, 5-star on HackerRank for problem solving"
  }
}

export default function TestPage() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function testGenerate() {
    setLoading(true)
    setError('')
    try {
      // For testing without auth, we'll test the Gemini call directly
      // via a test endpoint — see instructions below
      const res = await fetch('/api/test-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData: testFormData })
      })
      const data = await res.json()
      setResult(data)
    } catch (e: unknown) {
  if (e instanceof Error) {
    setError(e.message);
  } else {
    setError(String(e)); // Handles string throws or weird objects
  }
    setLoading(false)
  }}

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">AI Generate Test</h1>
      <button
        onClick={testGenerate}
        disabled={loading}
        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
      >
        {loading ? 'Generating... (30-60 seconds)' : 'Test AI Generation'}
      </button>
      {error && <p className="text-red-600 mt-4">{error}</p>}
      {result && (
        <pre className="mt-4 bg-gray-100 p-4 rounded text-xs overflow-auto max-h-[600px]">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  )
}


// app/test/page.js
// export default function TestPage() {
//   return (
//     <div>
//       <h1>Test Page</h1>
//       <p>This is a test page</p>
//     </div>
//   )
// }