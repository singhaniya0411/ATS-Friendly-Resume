import { FormData, ResumeJSON, JdMatchResult } from '@/../types/resume'

// ─────────────────────────────────────────────
// MAIN RESUME PROMPT
// ─────────────────────────────────────────────



export function buildResumePrompt(formData: FormData): string {
  const { personal, education, skills, projects, experience, target } = formData
  const hasJd = target.jdText && target.jdText.trim().length > 50

  const skillsFormatted = [
    skills.languages.length > 0 ? `Languages: ${skills.languages.join(', ')}` : '',
    skills.frontend.length > 0 ? `Frontend: ${skills.frontend.join(', ')}` : '',
    skills.backend.length > 0 ? `Backend: ${skills.backend.join(', ')}` : '',
    skills.tools.length > 0 ? `Tools: ${skills.tools.join(', ')}` : '',
  ].filter(Boolean).join('\n')

  return `You are an expert resume writer for Indian engineering students.

${hasJd ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
JOB DESCRIPTION (tailor resume to match this exactly):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${target.jdText}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
` : ''}

STUDENT PROFILE:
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
Tech: ${p.tech} | Date: ${p.date} | Link: ${p.link || 'none'}
What was built: ${p.bullet1}
Result/Impact: ${p.bullet2}
`).join('\n')}

Experience: ${experience.length > 0
    ? experience.map(e => `${e.role} at ${e.company} (${e.duration}): ${e.bullet1}. ${e.bullet2}`).join('\n')
    : 'None — fresher'}

Target Role: ${target.role}
Company Types: ${target.companyType.join(', ')}
Experience Level: ${target.experience}
${target.specificCompany ? `Specific Company: ${target.specificCompany}` : ''}
${target.about ? `Additional info: ${target.about}` : ''}

═══════════════════════════════════════
RETURN ONLY VALID JSON. No markdown. No backticks. No explanation.
═══════════════════════════════════════

{
  "name": "string",
  "email": "string",
  "phone": "string",
  "linkedin": "string",
  "github": "string",
  "portfolio": "",
  "summary": "${hasJd
    ? 'Write a 2-3 sentence summary using the EXACT keywords and role title from the job description. First person. Active voice. End with what they seek.'
    : '2-3 sentence professional summary. First person. Active voice. Include target role keywords.'}",
  "education": [
    {
      "degree": "Full degree e.g. Bachelor of Technology",
      "branch": "Branch name",
      "college": "Full college name",
      "university": "University name",
      "years": "2021 – 2025",
      "cgpa": "8.4 / 10",
      "relevantCourses": ["DSA", "DBMS", "OS", "Computer Networks"]
    }
  ],
  "skillGroups": [
    { "category": "Languages", "items": ["JavaScript", "Python"] },
    { "category": "Frontend", "items": ["React.js", "Next.js"] },
    { "category": "Backend", "items": ["Node.js", "Express.js"] },
    { "category": "Database", "items": ["PostgreSQL", "MongoDB"] },
    { "category": "Tools & DevOps", "items": ["Git", "Docker"] }
  ],
  "projects": [
    {
      "name": "Project name",
      "tech": "Tech stack string",
      "date": "Mon Year",
      "link": "url or empty",
      "bullets": [
        "${hasJd
          ? 'Action verb + what built + tech from JD if applicable + quantified result'
          : 'Strong past-tense action verb + what built + tech + impact/result'}",
        "Second bullet with specific technical detail or metric"
      ]
    }
  ],
  "experience": [],
  "achievements": ["Achievement with numbers/rank where possible"],
  "certifications": [],
  "coverLetter": "Write ONLY the body paragraphs of a cover letter - NO Greeting like Dear Hiring Manager, No closing like Sincerly, NO Signature. Just 3 paragraphs separated by \\n\\n. Para 1: who they are + role. Para 2: 2 relevant projects matching the role${hasJd ? ' and JD requirements' : ''}. Para 3: why this company/role, what they bring, confident closing sentence only (no sign-off)"
}

STRICT RULES:
1. Exact tech names: React.js not ReactJS, Node.js not NodeJS, PostgreSQL not Postgres
2. Every project bullet starts with past-tense action verb: Built, Developed, Implemented, Designed, Optimised, Reduced, Increased, Integrated, Deployed, Created
3. Quantify with numbers — estimate reasonably if not provided ("~30% improvement", "100+ users")
4. Do NOT invent companies or colleges — only use what was provided
5. If experience is empty, return empty array
${hasJd ? `6. CRITICAL: Extract the most important technical keywords from the JD and naturally incorporate them into the summary, skills, and project bullets. The resume must feel written specifically for this role.
7. If the JD mentions specific technologies the student listed in their skills, ensure those appear prominently in bullet points.` : ''}
`
}

// ─────────────────────────────────────────────
// KEYWORD GAP + MATCH SCORE PROMPT
// Called separately after resume is generated
// Only called when JD is provided
// ─────────────────────────────────────────────

export function buildAnalysisPrompt(resumeJson: ResumeJSON, jdText: string): string {
  // Build a flat text representation of the resume for analysis
  const resumeText = [
    resumeJson.summary,
    resumeJson.skillGroups.flatMap(g => g.items).join(', '),
    resumeJson.projects.flatMap(p => [...p.bullets, p.tech]).join(' '),
    resumeJson.experience.flatMap(e => e.bullets).join(' '),
    resumeJson.achievements.join(' '),
  ].join(' ')

  return `You are an ATS and resume expert. Analyse the match between this resume and job description.

RESUME CONTENT:
${resumeText}

JOB DESCRIPTION:
${jdText}

RETURN ONLY VALID JSON. No markdown. No backticks.

{
  "match_score": <integer 0-100, how well the resume matches this specific JD>,
  "match_reason": "<2-3 sentence explanation of the score — what matches well and what is missing>",
  "keywords_present": [
    "<keyword from JD that appears in resume>",
    "<keyword from JD that appears in resume>"
  ],
  "keywords_missing": [
    "<important keyword from JD NOT in resume>",
    "<important keyword from JD NOT in resume>"
  ]
}

RULES:
1. keywords_present: list 8-12 technical skills, tools, or concepts from the JD that ARE in the resume
2. keywords_missing: list 5-8 important technical terms from the JD that are NOT in the resume
3. match_score: be realistic — 60-75 is good for a partial match, 80+ is strong, 90+ is exceptional
4. Only include actual technical keywords (React.js, AWS, Docker) — not soft skills or generic words
5. Keep each keyword short: "React.js" not "experience with React.js framework"
`
}

// ─────────────────────────────────────────────
// GEMINI API CALLER — Resume generation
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 4096,
            responseMimeType: 'application/json',
          }
        })
      }
    )

    if (!response.ok) {
      const err = await response.json()
      return { success: false, error: `Gemini API ${response.status}: ${JSON.stringify(err)}` }
    }

    const data = await response.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!rawText) return { success: false, error: 'Empty response from Gemini' }

    try {
      const cleaned = rawText.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
      const resumeJson = JSON.parse(cleaned) as ResumeJSON
      return { success: true, resumeJson }
    } catch {
      console.error('[gemini] Parse error. Raw:', rawText.slice(0, 500))
      return { success: false, error: 'Failed to parse AI response as JSON' }
    }

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

// ─────────────────────────────────────────────
// GEMINI API CALLER — Keyword analysis
// ─────────────────────────────────────────────

export async function analyseKeywords(
  resumeJson: ResumeJSON,
  jdText: string
): Promise<{
  success: boolean
  result?: JdMatchResult
  error?: string
}> {
  const prompt = buildAnalysisPrompt(resumeJson, jdText)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json',
            thinkingConfig:{
              thinkingBudget:0
            }
          }
        })
      }
    )

    if (!response.ok) {
      return { success: false, error: 'Analysis API call failed' }
    }

    const data = await response.json()
    console.log("Data: ",data)
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    console.log("Raw Gemini Response: ",rawText)
    console.log("Ends with:", rawText.slice(-200))

    if (!rawText) return { success: false, error: 'Empty analysis response' }

    try {
      const cleaned = rawText.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
      const parsed = JSON.parse(cleaned)
      const result: JdMatchResult = {
        score: Math.min(100, Math.max(0, parseInt(parsed.match_score) || 0)),
        reason: parsed.match_reason || '',
        keywords: {
          present: Array.isArray(parsed.keywords_present) ? parsed.keywords_present : [],
          missing: Array.isArray(parsed.keywords_missing) ? parsed.keywords_missing : [],
        }
      }
      return { success: true, result }
    } catch {
      return { success: false, error: 'Failed to parse analysis response' }
    }

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Analysis failed'
    }
  }
}