import { ResumeJSON } from '@/../../types/resume'

const ACTION_VERBS = [
  'built', 'developed', 'implemented', 'designed', 'created',
  'optimised', 'optimized', 'reduced', 'increased', 'integrated',
  'deployed', 'engineered', 'architected', 'led', 'managed',
  'automated', 'improved', 'launched', 'delivered', 'migrated',
  'refactored', 'contributed', 'collaborated', 'established',
]

export function calculateAtsScore(resume: ResumeJSON): number {
  let score = 0

  // ─── Section completeness (40 points) ───
  if (resume.summary && resume.summary.length > 60)     score += 10
  if (resume.education && resume.education.length > 0)  score += 5
  if (resume.skillGroups && resume.skillGroups.length >= 3) score += 10
  if (resume.projects && resume.projects.length >= 2)   score += 10
  if (resume.achievements && resume.achievements.length > 0) score += 5

  // ─── Content quality (40 points) ───
  const allBullets = [
    ...(resume.projects?.flatMap(p => p.bullets) ?? []),
    ...(resume.experience?.flatMap(e => e.bullets) ?? []),
  ]

  // Action verb usage (up to 20 points)
  const verbCount = allBullets.filter(b =>
    ACTION_VERBS.some(v => b.toLowerCase().trim().startsWith(v))
  ).length
  score += Math.min(verbCount * 4, 20)

  // Quantified metrics — contains numbers (up to 10 points)
  const numbersCount = allBullets.filter(b => /\d+/.test(b)).length
  score += Math.min(numbersCount * 3, 10)

  // Skills count (10 points)
  const skillCount = resume.skillGroups?.flatMap(g => g.items).length ?? 0
  if (skillCount >= 15) score += 10
  else if (skillCount >= 10) score += 7
  else if (skillCount >= 5) score += 4

  // ─── Format compliance (20 points) ───
  // Always 20 — our react-pdf template is always ATS-safe
  score += 20

  return Math.min(Math.max(score, 0), 100)
}

// Score label for display
export function getScoreLabel(score: number): {
  label: string
  color: string
  description: string
} {
  if (score >= 85) return {
    label: 'Excellent',
    color: '#16a34a',
    description: 'Your resume will pass most ATS systems'
  }
  if (score >= 70) return {
    label: 'Good',
    color: '#2563eb',
    description: 'A few improvements would make it stronger'
  }
  if (score >= 55) return {
    label: 'Average',
    color: '#d97706',
    description: 'Add more quantified achievements'
  }
  return {
    label: 'Needs work',
    color: '#dc2626',
    description: 'Add more projects and action verbs'
  }
}