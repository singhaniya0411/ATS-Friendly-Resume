// ─────────────────────────────────────────────
// FORM INPUT TYPES (what student fills in)
// ─────────────────────────────────────────────

export interface PersonalInfo {
  name: string
  email: string
  phone: string
  linkedin: string
  github: string
  portfolio: string
}

export interface Education {
  degree: string        // "B.Tech"
  branch: string        // "Computer Science"
  college: string       // "Delhi Technological University"
  university: string    // "DTU" or same as college
  startYear: string     // "2021"
  endYear: string       // "2025"
  cgpa: string          // "8.4" — store as string to handle both 8.4/10 and 84%
}

export interface SkillGroup {
  category: string      // "Languages", "Frontend", "Backend", "Tools"
  items: string[]       // ["JavaScript", "Python", "React.js"]
}

export interface Project {
  name: string
  tech: string          // "React.js, Node.js, MongoDB"
  link: string
  date: string          // "Jan 2025"
  bullet1: string       // raw user input — AI will improve
  bullet2: string
}

export interface Experience {
  role: string
  company: string
  duration: string
  bullet1: string
  bullet2: string
}

export interface TargetInfo {
  role: string          // "SDE" | "Frontend Developer" etc
  companyType: string[] // ["Product", "Startup"]
  experience: string    // "Fresher" | "0-1 year" | "1-2 years"
  specificCompany: string
  about: string         // free text — anything extra
  jdText: string
}

export interface FormData {
  personal: PersonalInfo
  education: Education[]
  skills: {
    languages: string[]
    frontend: string[]
    backend: string[]
    tools: string[]
    aiml: string[]
    framework: string[]
    vector_databases: string[]
  }
  projects: Project[]
  experience: Experience[]
  target: TargetInfo
}

// ─────────────────────────────────────────────
// AI OUTPUT TYPES (what Gemini returns)
// ─────────────────────────────────────────────

export interface ResumeSkillGroup {
  category: string
  items: string[]
}

export interface ResumeProject {
  name: string
  tech: string
  date: string
  link: string
  bullets: string[]     // AI-improved bullet points
}

export interface ResumeExperience {
  role: string
  company: string
  duration: string
  bullets: string[]
}

export interface ResumeEducation {
  degree: string
  branch: string
  college: string
  university: string
  years: string         // "2021 – 2025" formatted
  cgpa: string          // "8.4 / 10" formatted
  relevantCourses: string[]
}

export interface ResumeJSON {
  name: string
  email: string
  phone: string
  linkedin: string
  github: string
  portfolio: string
  summary: string
  education: ResumeEducation[]
  skillGroups: ResumeSkillGroup[]
  projects: ResumeProject[]
  experience: ResumeExperience[]
  achievements: string[]
  certifications: string[]
  coverLetter: string   // included in same API call
}

// ─────────────────────────────────────────────
// DATABASE ROW TYPES
// ─────────────────────────────────────────────

export type ResumeStatus = 'pending' | 'generating' | 'generated' | 'paid' | 'failed'

export interface ResumeRow {
  id: string
  user_id: string
  form_data: FormData
  target_role: string
  resume_json: ResumeJSON | null
  cover_letter: string | null
  ats_score: number
  status: ResumeStatus
  payment_id: string | null
  template: 'classic' | 'modern' | 'minimal'
  pdf_url: string | null
  created_at: string
  updated_at: string
}

export interface PaymentRow {
  id: string
  user_id: string
  resume_id: string
  razorpay_order_id: string
  razorpay_payment_id: string | null
  razorpay_signature: string | null
  amount: number
  currency: string
  status: 'created' | 'paid' | 'failed'
  created_at: string
}

// ─────────────────────────────────────────────
// API RESPONSE TYPES
// ─────────────────────────────────────────────

export interface GenerateApiResponse {
  success: boolean
  data?: {
    resumeJson: ResumeJSON
    atsScore: number
    resumeId: string
  }
  error?: string
}

export interface PaymentOrderResponse {
  success: boolean
  orderId?: string
  amount?: number
  currency?: string
  keyId?: string
  error?: string
}

// Phase 2 Types
export interface KeywordAnalysis {
  present: string[]
  missing: string[]
}

export interface JdMatchResult {
  score: number
  reason : string
  keywords: KeywordAnalysis
}

export interface ResumeRowV2 extends ResumeRow{
  jd_text: string | null
  jd_match_score: number
  jd_match_reason: string | null
  keywords_present: string[]
  keywords_missing: string[]
}
