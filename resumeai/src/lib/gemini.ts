import { FormData, ResumeJSON, JdMatchResult } from '@/../types/resume'

// ─────────────────────────────────────────────
// KEYWORD ARRAY EXTRACTOR
// Bracket-walking approach — works on multiline arrays
// ─────────────────────────────────────────────

function parseKeywords(raw: string, fieldName: string): string[] {
  const fieldStart = raw.indexOf(`"${fieldName}"`)
  if (fieldStart === -1) return []

  const arrayStart = raw.indexOf('[', fieldStart)
  if (arrayStart === -1) return []

  // Walk forward to find the matching closing bracket
  let depth = 0
  let arrayEnd = -1
  let inStr = false
  let esc = false

  for (let i = arrayStart; i < raw.length; i++) {
    const c = raw[i]
    if (esc) { esc = false; continue }
    if (c === '\\') { esc = true; continue }
    if (c === '"') { inStr = !inStr; continue }
    if (inStr) continue
    if (c === '[') depth++
    if (c === ']') {
      depth--
      if (depth === 0) { arrayEnd = i; break }
    }
  }

  if (arrayEnd === -1) {
    // Array is truncated — extract whatever strings we can
    const partial = raw.slice(arrayStart)
    const matches = partial.match(/"([^"]+)"/g)
    if (!matches) return []
    return matches
      .map(m => m.replace(/"/g, ''))
      .filter(s => s.length > 0 && s.length < 60)
  }

  try {
    return JSON.parse(raw.slice(arrayStart, arrayEnd + 1))
      .filter((k: any) => typeof k === 'string')
  } catch {
    return []
  }
}

// ─────────────────────────────────────────────
// ROBUST JSON EXTRACTOR
// Handles clean JSON, fenced JSON, truncated JSON
//
// NOTE: falling through to Try 4/5 means Gemini's response was
// NOT valid JSON on a normal JSON.parse — usually because the
// model hit maxOutputTokens mid-write. Watch for the
// "[gemini] Partial extraction" / "Repaired truncated" log lines;
// they are a symptom of an undersized token budget, not a
// normal code path.
// ─────────────────────────────────────────────

function extractJson(raw: string): any {
  // Try 1: direct parse — cleanest path
  try { return JSON.parse(raw.trim()) } catch {}

  // Try 2: strip ```json ... ``` fences
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1].trim()) } catch {}
  }

  // Try 3: find first { ... } block (handles leading/trailing garbage text)
  const braceStart = raw.indexOf('{')
  const braceEnd = raw.lastIndexOf('}')
  if (braceStart !== -1 && braceEnd !== -1 && braceEnd > braceStart) {
    try { return JSON.parse(raw.slice(braceStart, braceEnd + 1)) } catch {}
  }

  // Try 4: partial extraction for analysis responses (JSON truncated mid-write)
  // Schema order is match_score -> match_reason -> keywords_present ->
  // keywords_missing specifically so that if truncation happens, the two
  // scalar fields (score, reason) are captured before the larger arrays.
  if (raw.includes('"match_score"')) {
    try {
      const scoreMatch = raw.match(/"match_score"\s*:\s*(\d+)/)
      const reasonMatch = raw.match(/"match_reason"\s*:\s*"((?:[^"\\]|\\.)*)"/)

      const present = parseKeywords(raw, 'keywords_present')
      const missing = parseKeywords(raw, 'keywords_missing')

      const looksTruncated = !reasonMatch || !raw.trim().endsWith('}')
      console.log('[gemini] Partial extraction — score:', scoreMatch?.[1],
        'present:', present.length, 'missing:', missing.length,
        looksTruncated ? '(response appears TRUNCATED — raise maxOutputTokens)' : '')

      if (scoreMatch) {
        return {
          match_score: parseInt(scoreMatch[1]),
          keywords_present: present,
          keywords_missing: missing,
          match_reason: reasonMatch?.[1] || 'Analysis completed.',
        }
      }
    } catch {}
  }

  // Try 5: truncated resume JSON — repair by closing open brackets
  if (raw.includes('"name"') && raw.includes('"summary"')) {
    try {
      let repairedJson = raw.trim()
      let openBraces = 0
      let openBrackets = 0
      let inString = false
      let escaped = false

      for (const char of repairedJson) {
        if (escaped) { escaped = false; continue }
        if (char === '\\') { escaped = true; continue }
        if (char === '"') { inString = !inString; continue }
        if (inString) continue
        if (char === '{') openBraces++
        if (char === '}') openBraces--
        if (char === '[') openBrackets++
        if (char === ']') openBrackets--
      }

      if (inString) repairedJson += '"'
      for (let i = 0; i < openBrackets; i++) repairedJson += ']'
      for (let i = 0; i < openBraces; i++) repairedJson += '}'

      const parsed = JSON.parse(repairedJson)
      console.log('[gemini] Repaired truncated resume JSON successfully (raise maxOutputTokens to avoid this)')
      return parsed
    } catch {}
  }

  return null
}

// ─────────────────────────────────────────────
// CORE GEMINI CALLER WITH FALLBACK
// Primary: gemini-2.5-flash
// Fallback: gemini-1.5-flash
// ─────────────────────────────────────────────

async function callGemini(
  prompt: string,
  maxOutputTokens = 4096,
  temperature = 0.3
): Promise<{ success: boolean; text?: string; error?: string; modelUsed?: string; finishReason?: string }> {

  const models = ['gemini-3.1-flash-lite','gemini-2.5-flash', 'gemini-3.5-flash','gemini-2.5-flash-lite','gemini-3-flash-preview']

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`

    for (let attempt = 1; attempt <= 2; attempt++) {
      console.log(`[gemini] ${model} attempt ${attempt}/2`)

      let response: Response
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature,
              maxOutputTokens,
              responseMimeType: 'application/json',
            }
          })
        })
      } catch (networkErr) {
        console.error(`[gemini] ${model} network error:`, networkErr)
        await new Promise(r => setTimeout(r, 3000))
        break
      }

      // 429 = rate limited — wait and retry SAME model
      if (response.status === 429) {
        const waitMs = attempt * 8000
        console.log(`[gemini] ${model} rate limited. Waiting ${waitMs / 1000}s...`)
        await new Promise(r => setTimeout(r, waitMs))
        continue
      }

      // 503 / 529 = overloaded — skip to fallback immediately
      if (response.status === 503 || response.status === 529) {
        console.log(`[gemini] ${model} overloaded (${response.status}). Trying fallback...`)
        break
      }

      // Other non-OK responses
      if (!response.ok) {
        let errMsg = `HTTP ${response.status}`
        try {
          const errBody = await response.json()
          errMsg = errBody?.error?.message || errMsg
        } catch {}

        if (
          response.status === 429 ||
          errMsg.toLowerCase().includes('quota') ||
          errMsg.toLowerCase().includes('billing') ||
          errMsg.toLowerCase().includes('resource_exhausted')
        ) {
          console.log(`[gemini] ${model} quota exhausted. Trying fallback...`)
          break
        }

        console.error(`[gemini] ${model} unexpected error:`, errMsg)
        return { success: false, error: errMsg }
      }

      // Success — extract text
      try {
        const data = await response.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
        const finishReason = data?.candidates?.[0]?.finishReason

        if (!text) {
          console.warn(`[gemini] ${model} returned empty text. Trying fallback...`)
          break
        }

        // A 200 response is not proof the JSON is complete — if Gemini hit
        // the token cap mid-write, finishReason will say so even though
        // the HTTP call "succeeded". Surface that here instead of letting
        // extractJson() silently paper over it downstream.
        if (finishReason === 'MAX_TOKENS') {
          console.warn(`[gemini] ${model} hit MAX_TOKENS (budget: ${maxOutputTokens}). ` +
            `Response text is likely truncated — raise maxOutputTokens for this call.`)
        }

        console.log(`[gemini] Success with ${model}${finishReason ? ` (finishReason: ${finishReason})` : ''}`)
        return { success: true, text, modelUsed: model, finishReason }

      } catch (parseErr) {
        console.error(`[gemini] ${model} response parse error:`, parseErr)
        break
      }
    }
  }

  return {
    success: false,
    error: 'AI is currently busy. Please try again in 1–2 minutes.'
  }
}

// ─────────────────────────────────────────────
// MAIN RESUME PROMPT
// ─────────────────────────────────────────────

export function buildResumePrompt(formData: FormData): string {
  const { personal, education, skills, projects, experience, target } = formData
  const hasJd = !!(target.jdText && target.jdText.trim().length > 50)

  const skillsFormatted = [
    skills.languages?.length > 0 ? `Languages: ${skills.languages.join(', ')}` : '',
    skills.frontend?.length > 0 ? `Frontend: ${skills.frontend.join(', ')}` : '',
    skills.backend?.length > 0 ? `Backend: ${skills.backend.join(', ')}` : '',
    skills.tools?.length > 0 ? `Tools: ${skills.tools.join(', ')}` : '',
    (skills as any).aiml?.length > 0 ? `AI/ML: ${(skills as any).aiml.join(', ')}` : '',
    (skills as any).framework?.length > 0 ? `Frameworks: ${(skills as any).framework.join(', ')}` : '',
    (skills as any).vector_databases?.length > 0 ? `Vector DBs: ${(skills as any).vector_databases.join(', ')}` : '',
  ].filter(Boolean).join('\n')

  // Truncate JD to prevent token overflow
  const jdTruncated = target.jdText?.slice(0, 1500)
  const jdTruncatedNote = (target.jdText?.length || 0) > 1500 ? '\n[JD truncated for brevity]' : ''

  return `You are an expert resume writer for Indian engineering students.

${hasJd ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
JOB DESCRIPTION (tailor resume to match this exactly):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${jdTruncated}${jdTruncatedNote}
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
What was built: ${p.bullet1?.slice(0, 200)}
Result/Impact: ${p.bullet2?.slice(0, 200)}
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
  "coverLetter": "Write ONLY the body paragraphs of a cover letter — NO greeting like Dear Hiring Manager, NO closing like Sincerely, NO signature. Just 3 paragraphs separated by \\n\\n. Para 1: who they are + target role. Para 2: 2 specific projects matching this role${hasJd ? ' and JD requirements' : ''}. Para 3: why this company/role, what they bring, confident closing sentence only (no sign-off)."
}

STRICT RULES:
1. Exact tech names: React.js not ReactJS, Node.js not NodeJS, PostgreSQL not Postgres
2. Every project bullet starts with a past-tense action verb: Built, Developed, Implemented, Designed, Optimised, Reduced, Increased, Integrated, Deployed, Created
3. Quantify with numbers — estimate reasonably if not provided ("~30% improvement", "100+ users")
4. Do NOT invent companies or colleges — only use what was provided
5. If experience is empty, return empty array
${hasJd ? `6. CRITICAL: Extract the most important technical keywords from the JD and naturally incorporate them into the summary, skills, and project bullets.
7. If the JD mentions specific technologies the student listed in their skills, ensure those appear prominently in bullet points.` : ''}
`
}

// ─────────────────────────────────────────────
// KEYWORD GAP + MATCH SCORE PROMPT
//
// Schema order matters: match_score and match_reason come FIRST,
// before the larger keyword arrays. If the model ever runs out of
// output tokens mid-response, the two most important scalar fields
// are already written rather than being lost.
// ─────────────────────────────────────────────

export function buildAnalysisPrompt(resumeJson: ResumeJSON, jdText: string): string {
  const resumeText = [
    resumeJson.summary,
    resumeJson.skillGroups?.flatMap(g => g.items).join(', ') || '',
    resumeJson.projects?.flatMap(p => [...(p.bullets || []), p.tech]).join(' ') || '',
    resumeJson.experience?.flatMap(e => e.bullets || []).join(' ') || '',
    resumeJson.achievements?.join(' ') || '',
  ].filter(Boolean).join(' ')

  // Truncate JD for analysis too
  const jdForAnalysis = jdText?.slice(0, 1500)

  return `You are an ATS and resume expert. Analyse the match between this resume and job description.

RESUME CONTENT:
${resumeText}

JOB DESCRIPTION:
${jdForAnalysis}

RETURN ONLY VALID JSON. No markdown. No backticks. No extra text before or after.
Write the fields in EXACTLY this order — match_score and match_reason first:

{
  "match_score": <integer 0-100>,
  "match_reason": "<One sentence only. Max 20 words.>",
  "keywords_present": ["keyword1", "keyword2", "keyword3"],
  "keywords_missing": ["keyword1", "keyword2", "keyword3"]
}

RULES:
1. keywords_present: exactly 6-10 technical keywords from the JD that are ACTUALLY present in the resume text above — do not include a keyword unless it literally appears in the resume content
2. keywords_missing: exactly 4-6 important technical keywords from the JD NOT in resume
3. match_score: 60-75 good partial match, 80+ strong, 90+ exceptional
4. Only technical terms — no soft skills, no generic phrases
5. Short keywords only: "React.js" not "experience with React.js"
6. match_reason: one sentence, under 20 words, state the main match and gap
7. Keep the entire response compact — no extra whitespace, no repeated keywords across the two arrays
`
}

// ─────────────────────────────────────────────
// EXPORTED: Generate resume
// ─────────────────────────────────────────────

export async function generateResume(formData: FormData): Promise<{
  success: boolean
  resumeJson?: ResumeJSON
  modelUsed?: string
  error?: string
}> {
  try {
    const prompt = buildResumePrompt(formData)

    console.log('[gemini] Starting resume generation...')
    const result = await callGemini(prompt, 8192, 0.3)

    if (!result.success || !result.text) {
      return { success: false, error: result.error || 'Gemini returned no result' }
    }

    const parsed = extractJson(result.text)

    if (!parsed) {
      console.error('[gemini] Resume parse failed. Raw:', result.text?.slice(0, 300))
      return { success: false, error: 'Failed to parse AI response as JSON' }
    }

    console.log('[gemini] Resume generated successfully. Model:', result.modelUsed)
    return { success: true, resumeJson: parsed as ResumeJSON, modelUsed: result.modelUsed }

  } catch (error) {
    console.error('[gemini] generateResume threw:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unexpected error in generateResume'
    }
  }
}

// ─────────────────────────────────────────────
// EXPORTED: Analyse keywords
//
// maxOutputTokens raised from 2048 -> 4096. At 2048, a verbose
// 12-item keywords_present array plus JSON overhead was enough to
// hit the cap before keywords_missing/match_reason were ever
// written, which silently produced empty/placeholder results
// (see extractJson's Try 4 branch and the schema reorder above).
// ─────────────────────────────────────────────

export async function analyseKeywords(
  resumeJson: ResumeJSON,
  jdText: string
): Promise<{
  success: boolean
  result?: JdMatchResult
  error?: string
}> {
  try {
    const prompt = buildAnalysisPrompt(resumeJson, jdText)

    console.log('[gemini] Starting keyword analysis...')
    const result = await callGemini(prompt, 4096, 0.1)

    if (!result.success || !result.text) {
      return { success: false, error: result.error || 'Analysis returned no result' }
    }

    console.log('[gemini] Analysis raw (first 200 chars):', result.text?.slice(0, 200))

    const parsed = extractJson(result.text)

    if (!parsed) {
      console.error('[gemini] Analysis parse failed. Raw:', result.text?.slice(0, 500))
      return { success: false, error: 'Failed to parse analysis response' }
    }

    const analysisResult: JdMatchResult = {
      score: Math.min(100, Math.max(0, parseInt(String(parsed.match_score)) || 0)),
      reason: parsed.match_reason || '',
      keywords: {
        present: Array.isArray(parsed.keywords_present) ? parsed.keywords_present : [],
        missing: Array.isArray(parsed.keywords_missing) ? parsed.keywords_missing : [],
      }
    }

    console.log('[gemini] Analysis success. Score:', analysisResult.score,
      '| Present:', analysisResult.keywords.present.length,
      '| Missing:', analysisResult.keywords.missing.length,
      '| Model:', result.modelUsed,
      '| finishReason:', result.finishReason)

    return { success: true, result: analysisResult }

  } catch (error) {
    console.error('[gemini] analyseKeywords threw:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unexpected error in analyseKeywords'
    }
  }
}