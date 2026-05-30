import { FormData, ResumeJSON } from '@/../../types/resume'

// ─────────────────────────────────────────────
// PROMPT BUILDER
// ─────────────────────────────────────────────

export function buildResumePrompt(formData: FormData): string {
  const { personal, education, skills, projects, experience, target } = formData

  // Format skills into readable string for prompt
  const skillsFormatted = [
    skills.languages.length > 0 ? `Languages: ${skills.languages.join(', ')}` : '',
    skills.frontend.length > 0 ? `Frontend: ${skills.frontend.join(', ')}` : '',
    skills.backend.length > 0 ? `Backend: ${skills.backend.join(', ')}` : '',
    skills.tools.length > 0 ? `Tools: ${skills.tools.join(', ')}` : '',
  ].filter(Boolean).join('\n')

  return `You are an expert resume writer specialising in Indian engineering students applying to tech companies.

Generate a complete, ATS-optimised resume as a JSON object.

STUDENT DATA:
Name: ${personal.name}
Email: ${personal.email}
Phone: ${personal.phone}
LinkedIn: ${personal.linkedin || 'not provided'}
GitHub: ${personal.github || 'not provided'}

Education:
${education.map(e => `- ${e.degree} in ${e.branch} from ${e.college} (${e.startYear}–${e.endYear}), CGPA: ${e.cgpa}`).join('\n')}

Skills:
${skillsFormatted}

Projects:
${projects.map((p, i) => `
Project ${i + 1}: ${p.name}
Tech Stack: ${p.tech}
Date: ${p.date}
Link: ${p.link || 'none'}
What was built: ${p.bullet1}
Impact/Result: ${p.bullet2}
`).join('\n')}

Work Experience:
${experience.length > 0
    ? experience.map(e => `- ${e.role} at ${e.company} (${e.duration}): ${e.bullet1}. ${e.bullet2}`).join('\n')
    : 'None — fresher'}

Target Role: ${target.role}
Target Company Type: ${target.companyType.join(', ')}
Experience Level: ${target.experience}
${target.specificCompany ? `Specific Company: ${target.specificCompany}` : ''}
${target.about ? `Additional Info: ${target.about}` : ''}

─────────────────────────────────────────
INSTRUCTIONS:
─────────────────────────────────────────

Return ONLY valid JSON. No markdown. No backticks. No explanation before or after. Just the JSON object.

The JSON must follow this EXACT structure:

{
  "name": "student full name",
  "email": "email address",
  "phone": "+91 XXXXX XXXXX",
  "linkedin": "linkedin URL or empty string",
  "github": "github URL or empty string",
  "portfolio": "portfolio URL or empty string",
  
  "summary": "2-3 sentence professional summary. First person. Active voice. Include 2-3 keywords from the target role (${target.role}). Mention college and degree. End with what they are seeking.",
  
  "education": [
    {
      "degree": "Full degree name e.g. Bachelor of Technology",
      "branch": "Branch name e.g. Computer Science and Engineering",
      "college": "Full official college name",
      "university": "University name if different from college, else same",
      "years": "2021 – 2025",
      "cgpa": "8.4 / 10",
      "relevantCourses": ["Data Structures", "DBMS", "OS", "Computer Networks", "Software Engineering"]
    }
  ],
  
  "skillGroups": [
    { "category": "Languages", "items": ["JavaScript", "Python", "Java"] },
    { "category": "Frontend", "items": ["React.js", "Next.js", "Tailwind CSS", "HTML5", "CSS3"] },
    { "category": "Backend", "items": ["Node.js", "Express.js", "REST APIs"] },
    { "category": "Database", "items": ["PostgreSQL", "MongoDB", "Redis"] },
    { "category": "Tools & DevOps", "items": ["Git", "GitHub", "VS Code", "Postman", "Vercel"] }
  ],
  
  "projects": [
    {
      "name": "Project name",
      "tech": "React.js, Node.js, MongoDB",
      "date": "Jan 2025",
      "link": "github.com/... or empty string",
      "bullets": [
        "Past-tense action verb + what you built + key technology + quantified impact (e.g. Built a REST API serving 500+ requests/day using Node.js and Express, reducing response time by 35%)",
        "Past-tense action verb + specific technical detail or feature (e.g. Implemented JWT authentication and role-based access control securing user data for 200+ registered users)"
      ]
    }
  ],
  
  "experience": [],
  
  "achievements": [
    "Specific achievement — include rank, percentile, or number wherever possible"
  ],
  
  "certifications": [],
  
  "coverLetter": "Three paragraph cover letter.\n\nParagraph 1: Who the student is, their degree, college, target role, and one key strength.\n\nParagraph 2: Two specific projects or skills that directly match the target role (${target.role}). Be concrete about technologies and results.\n\nParagraph 3: Why they want this type of role, what they bring, professional closing line."
}

STRICT RULES — follow every single one:
1. Technology names must be EXACT: React.js (not ReactJS), Node.js (not NodeJS), PostgreSQL (not Postgres), Next.js (not NextJS)
2. Every project bullet MUST start with a past-tense action verb: Built, Developed, Implemented, Designed, Optimised, Reduced, Increased, Integrated, Deployed, Created, Engineered, Architected
3. Quantify with numbers wherever possible — if student didn't provide numbers, make reasonable estimates (e.g. "improved performance by ~30%", "supports 100+ concurrent users")
4. Summary MUST include keywords from target role: ${target.role}
5. Dates always formatted as "Month Year – Month Year" (e.g. "May 2024 – Jul 2024") or "Year – Year"
6. Skills as plain text arrays — no percentages, no levels, no ratings
7. Do NOT invent companies or colleges — only use what was provided
8. If experience array input is empty, return empty array in JSON
9. Cover letter paragraphs separated by \\n\\n
10. All strings properly escaped for valid JSON
`
}

// ─────────────────────────────────────────────
// GEMINI API CALLER
// ─────────────────────────────────────────────

export async function generateResume(formData: FormData): Promise<{
  success: boolean
  resumeJson?: ResumeJSON
  error?: string
}> {
  const prompt = buildResumePrompt(formData)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.3,         // lower = more consistent, less creative
            maxOutputTokens: 4096,
            responseMimeType: 'application/json',  // CRITICAL: forces clean JSON, no backticks
          }
        })
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      console.error('Gemini API error:', errorData)
      return {
        success: false,
        error: `Gemini API error: ${response.status} — ${JSON.stringify(errorData)}`
      }
    }

    const data = await response.json()

    // Extract text from Gemini response structure
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!rawText) {
      return { success: false, error: 'Empty response from Gemini' }
    }

    // Parse JSON — responseMimeType should ensure clean JSON but handle edge cases
    let resumeJson: ResumeJSON
    try {
      // Strip any accidental backticks just in case
      const cleaned = rawText
        .replace(/^```json\n?/, '')
        .replace(/\n?```$/, '')
        .trim()
      resumeJson = JSON.parse(cleaned)
    } catch (parseError) {
      console.error('JSON parse error. Raw text:', rawText)
      return { success: false, error: 'Failed to parse AI response as JSON' }
    }

    return { success: true, resumeJson }

  } catch (error) {
    console.error('generateResume error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}