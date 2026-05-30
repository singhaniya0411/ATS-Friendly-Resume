// TEMPORARY — delete before launch
import { NextResponse } from 'next/server'
import { generateResumePdf, generateCoverLetterPdf } from '@/../lib/pdf'
import { ResumeJSON } from '@/../types/resume'

// Sample data to test with — realistic looking
const sampleResumeJson: ResumeJSON = {
  name: "Arjun Sharma",
  email: "arjun.sharma@email.com",
  phone: "+91 98765 43210",
  linkedin: "linkedin.com/in/arjunsharma",
  github: "github.com/arjunsharma",
  portfolio: "",
  summary: "Final year B.Tech Computer Science student at Delhi Technological University with expertise in full-stack development using React.js and Node.js. Built 3 production-ready projects serving 500+ users. Seeking a Software Development Engineer role at a product-based company to build scalable solutions.",
  education: [
    {
      degree: "Bachelor of Technology",
      branch: "Computer Science and Engineering",
      college: "Delhi Technological University",
      university: "Delhi Technological University",
      years: "2021 – 2025",
      cgpa: "8.4 / 10",
      relevantCourses: ["Data Structures & Algorithms", "DBMS", "Operating Systems", "Computer Networks", "Software Engineering"]
    }
  ],
  skillGroups: [
    { category: "Languages", items: ["JavaScript", "TypeScript", "Python", "Java", "C++"] },
    { category: "Frontend", items: ["React.js", "Next.js", "Tailwind CSS", "HTML5", "CSS3"] },
    { category: "Backend", items: ["Node.js", "Express.js", "REST APIs", "GraphQL"] },
    { category: "Database", items: ["PostgreSQL", "MongoDB", "Redis", "Supabase"] },
    { category: "Tools & DevOps", items: ["Git", "GitHub", "Docker", "Vercel", "Postman"] }
  ],
  projects: [
    {
      name: "ResumeAI — AI Resume Generator",
      tech: "Next.js, Gemini API, Supabase, Razorpay",
      date: "Jan 2025",
      link: "github.com/arjunsharma/resumeai",
      bullets: [
        "Built a full-stack SaaS product generating ATS-optimised resumes for 200+ engineering students using Google Gemini API, reducing manual resume writing time by 95%",
        "Implemented Razorpay payment integration with server-side HMAC signature verification and Supabase PostgreSQL database with Row Level Security for user data protection"
      ]
    },
    {
      name: "E-Commerce Platform",
      tech: "React.js, Node.js, MongoDB, Stripe",
      date: "Oct 2024",
      link: "github.com/arjunsharma/ecommerce",
      bullets: [
        "Developed a production-ready e-commerce platform with product listings, cart management, and Stripe payment integration handling 50+ concurrent users during load testing",
        "Implemented JWT authentication, Redis caching for product data, and deployed to AWS EC2 achieving 99.9% uptime over 3 months"
      ]
    },
    {
      name: "Real-Time Chat Application",
      tech: "Socket.io, React.js, Express.js, MongoDB",
      date: "Jul 2024",
      link: "github.com/arjunsharma/chatapp",
      bullets: [
        "Engineered a real-time messaging application supporting 100+ concurrent users with Socket.io WebSockets, private rooms, and message history",
        "Optimised database queries with MongoDB indexes reducing message load time by 40% and implemented end-to-end message encryption"
      ]
    }
  ],
  experience: [],
  achievements: [
    "Top 10 finish among 200+ teams at DTU Annual Hackathon 2024 — built an AI-powered waste management system",
    "5-star Gold Badge on HackerRank for Problem Solving — top 5% globally in algorithms",
    "Google Cloud Certified — Associate Cloud Engineer (2024)"
  ],
  certifications: [],
  coverLetter: "I am Arjun Sharma, a final year B.Tech Computer Science student at Delhi Technological University, applying for the Software Development Engineer position. With strong expertise in full-stack development using React.js, Node.js, and cloud technologies, I am excited to contribute to building scalable products.\n\nMy recent project, ResumeAI, demonstrates my ability to build complete production systems — I integrated Google Gemini API for AI-powered document generation, implemented secure Razorpay payment flows with HMAC verification, and deployed to Vercel with a PostgreSQL backend serving 200+ users. Additionally, my e-commerce platform handling 50+ concurrent users showcases my understanding of scalable architecture and performance optimisation.\n\nI am drawn to product-based companies where I can contribute to features used by millions of users. I bring strong fundamentals in data structures and algorithms (HackerRank 5-star), practical full-stack skills, and a habit of shipping complete, production-ready products. I would love to discuss how I can contribute to your engineering team."
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'resume'

  try {
    const buffer = type === 'cover'
      ? await generateCoverLetterPdf(sampleResumeJson)
      : await generateResumePdf(sampleResumeJson)

    const filename = type === 'cover'
      ? 'arjun-sharma-cover-letter.pdf'
      : 'arjun-sharma-resume.pdf'

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      }
    })
  } catch (error) {
    console.error('PDF test error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed' },
      { status: 500 }
    )
  }
}