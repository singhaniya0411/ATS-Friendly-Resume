// src/app/page.tsx
// COMPLETE REPLACEMENT — fixes all color, border, overlap, and layout issues

import Link from 'next/link'
import Navbar from '@/components/ui/Navbar'
import Footer from '@/components/ui/Footer'

export default function LandingPage() {
  return (
    <div>
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StatsStrip />
        <HowItWorksSection />
        <FeaturesSection />
        <SampleResumeSection />
        <PricingSection />
        <TestimonialsSection />
        <FaqSection />
        <CtaBanner />
      </main>
    </div>
      <Footer />
      </div>
  )
}

// ─────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)' }}
    >
      {/* Subtle background circles — decorative only, no z-index conflict */}
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{ background: '#818cf8', transform: 'translate(30%, -30%)' }}
      />
      <div
        className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
        style={{ background: '#a78bfa', transform: 'translate(-30%, 30%)' }}
      />

      <div className="relative max-w-5xl mx-auto px-4 py-20 sm:py-28 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full border"
          style={{ borderColor: 'rgba(165,180,252,0.4)', background: 'rgba(99,102,241,0.25)' }}>
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
          <span className="text-sm font-medium" style={{ color: '#c7d2fe' }}>
            500+ resumes generated this month
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-5">
          ATS-ready resume in{' '}
          <span
            className="block sm:inline"
            style={{ color: '#a5b4fc' }}
          >
            30 seconds
          </span>
        </h1>

        {/* Sub */}
        <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed"
          style={{ color: '#c7d2fe' }}>
          Built for Indian engineering students. Fill one form, AI generates your
          resume + cover letter. Download PDF.{' '}
          <span className="font-bold text-white">Only ₹49.</span>
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
          <Link
            href="/generate"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{
              background: "#ffffff",
              color: "#1e1b4b",
            }}
          >
            ✨ Generate my resume — Free Preview
          </Link>

          <a
            href="#how-it-works"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-sm border transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10"
            style={{
              borderColor: "rgba(165,180,252,0.5)",
              color: "#c7d2fe",
              background: "transparent",
            }}
          >
            See how it works →
          </a>
        </div>

        {/* Trust row */}
        <div className="flex flex-wrap items-center justify-center" style={{marginTop:'14px'}}>
          {[
            '✓ ATS optimised',
            '✓ Cover letter included',
            '✓ 30-second delivery',
            '✓ Saved forever',
          ].map((t, i) => (
            <div key={i} className="text-sm" style={{ color: '#ffffff', marginLeft:'10px', marginRight:'10px' }}>{t}</div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// STATS STRIP
// ─────────────────────────────────────────────
function StatsStrip() {
  const stats = [
    { num: '500+', label: 'Resumes generated' },
    { num: '₹49', label: 'One-time price' },
    { num: '30s', label: 'Average delivery time' },
    { num: '88/100', label: 'Average ATS score' },
  ]
  return (
    <div className='flex justify-center items-center'>
    <div className="rounded-2xl" style={{backgroundColor:'#432dd7',marginTop:'20px',padding:'12px', width:'85vw'}}>
      <div className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="text-center">
            <p className="text-xl sm:text-2xl font-extrabold text-white">{s.num}</p>
            <p className="text-sm mt-0.5" style={{ color: '#c7d2fe' }}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// HOW IT WORKS
// ─────────────────────────────────────────────
function HowItWorksSection() {
  const steps = [
    {
      num: '1',
      icon: '📝',
      title: 'Fill your details',
      desc: 'Enter education, skills, projects and target role in our 5-step form. Takes about 3 minutes.',
      color: '#eef2ff',
      numColor: '#4f46e5',
    },
    {
      num: '2',
      icon: '🤖',
      title: 'AI builds your resume',
      desc: 'Gemini AI writes powerful bullet points, optimises keywords, and tailors content to your role.',
      color: '#f5f3ff',
      numColor: '#7c3aed',
    },
    {
      num: '3',
      icon: '💳',
      title: 'Pay ₹49, download PDF',
      desc: 'Pay once via UPI or card. Get resume + cover letter as a clean PDF instantly. No subscription.',
      color: '#ecfdf5',
      numColor: '#059669',
    },
  ]

  return (
    <section id="how-it-works" className="py-20 px-4" style={{ background: '#edf0fd',marginTop:'20px' }}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            How it works
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Resume ready in 3 steps
          </h2>
          <p className="mt-3 mb-3 text-gray-500 max-w-lg mx-auto">
            No freelancer. No waiting. Fill the form, AI does the work, you download.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <div key={i}
              className="rounded-2xl p-6 border"
              style={{ background: step.color, borderColor: '#e2e8f0' }}>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-white text-lg mb-4 flex-shrink-0"
                style={{ background: step.numColor }}>
                {step.num}
              </div>
              <div className="text-3xl mb-3">{step.icon}</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center" style={{marginTop:'20px'}}>
          <Link
            href="/generate"
            className="inline-flex items-center gap-2 font-semibold px-8 py-3.5 rounded-xl text-white transition-colors"
            style={{ background: '#4f46e5' }}>
            Start now — free preview →
          </Link>
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// FEATURES
// ─────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      icon: '🎯',
      title: 'ATS Optimised',
      desc: 'Single-column layout, standard headings, no tables or images. Parses cleanly on every ATS system.',
      accent: '#4f46e5',
      bg: '#eef2ff',
    },
    {
      icon: '🤖',
      title: 'AI bullet points',
      desc: 'Gemini AI rewrites your project descriptions with strong action verbs and quantified impact.',
      accent: '#7c3aed',
      bg: '#f5f3ff',
    },
    {
      icon: '✉️',
      title: 'Cover letter included',
      desc: 'A tailored 3-paragraph cover letter alongside your resume — same ₹49, no extra charge.',
      accent: '#0891b2',
      bg: '#ecfeff',
    },
    {
      icon: '⚡',
      title: '30-second delivery',
      desc: 'No waiting days for a freelancer. AI generates in 30 seconds, pay and download instantly.',
      accent: '#d97706',
      bg: '#fffbeb',
    },
    {
      icon: '💾',
      title: 'Saved forever',
      desc: 'All resumes saved to your account forever. Re-download anytime at no extra charge.',
      accent: '#059669',
      bg: '#ecfdf5',
    },
    {
      icon: '📱',
      title: 'Pay via UPI',
      desc: 'Pay with any UPI app, debit card, or net banking — powered by Razorpay.',
      accent: '#e11d48',
      bg: '#fff1f2',
    },
  ]

  return (
    <section className="py-20 px-4 bg-white">
     <hr className="border-t border-gray-300" style={{marginBottom:'25px'}}/>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            Features
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-5 mt-4">
            Everything you need to get hired
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 " style={{gap:'16px'}}>
          {features.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl p-5 border transition-all hover:-translate-y-0.5"
              style={{ background: f.bg, borderColor: '#e2e8f0' }}>
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1.5 text-base">{f.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// SAMPLE RESUME
// ─────────────────────────────────────────────
function SampleResumeSection() {
  return (
    <section className="py-20 px-4" style={{ background: '#f8fafc' }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            Sample output
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Your resume will look like this
          </h2>
          <p className="text-gray-500 mt-3 max-w-md mx-auto text-sm mb-3">
            Clean, professional, ATS-safe. No fancy design that confuses parsers.
          </p>
        </div>

        {/* Resume mock */}
<div className="max-w-2xl mx-auto rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white">
  <div className="px-4 sm:px-8 py-5 sm:py-6">

    {/* Header */}
    <div className="text-center pb-4 mb-4 border-b border-gray-200">
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight pt-4">
        Arjun Sharma
      </h3>
      <p className="text-xs sm:text-sm text-gray-500 mt-1 break-all sm:break-normal">
        <a href="mailto:arjun@email.com">arjun@email.com</a> · <a href="tel:+91 9876543210">+91 98765 43210</a>
      </p>
      <p className="text-xs sm:text-sm text-blue-600 mt-0.5 break-all sm:break-normal">
        <a href="https://www.linkedin.com/in/arjunsharma">LinkedIn</a> · <a href="http://www.github.com/">GitHub</a>
      </p>
    </div>

    {/* Summary */}
    <div className="mb-4">
      <h4 className="text-sm sm:text-sm font-semibold uppercase tracking-wider text-gray-800 mb-1.5">
        Professional Summary
      </h4>
      <p className="text-sm sm:text-sm text-gray-700 leading-relaxed">
        Final year B.Tech Computer Science student at DTU with expertise in
        full-stack development using React.js and Node.js. Built 3 production-ready
        projects serving 500+ users. Seeking SDE role at a product-based company.
      </p>
    </div>

    {/* Education */}
    <div className="mb-4 pt-3 border-t border-gray-200">
      <h4 className="text-sm sm:text-sm font-semibold uppercase tracking-wider text-gray-800 mb-1.5">
        Education
      </h4>
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <p className="text-sm sm:text-sm font-semibold text-gray-900 leading-snug">
            B.Tech Computer Science — DTU
          </p>
          <p className="text-xs sm:text-xs text-gray-500 mt-0.5">CGPA: 8.4 / 10</p>
        </div>
        <span className="text-xs sm:text-xs text-gray-500 flex-shrink-0 whitespace-nowrap">
          2021 – 2025
        </span>
      </div>
    </div>

    {/* Skills */}
    <div className="mb-4 pt-3 border-t border-gray-200">
      <h4 className="text-sm sm:text-sm font-semibold uppercase tracking-wider text-gray-800 mb-1.5">
        Technical Skills
      </h4>
      <div className="space-y-0.5">
        {[
          { label: 'Languages', value: 'JavaScript, TypeScript, Python, Java' },
          { label: 'Frontend', value: 'React.js, Next.js, Tailwind CSS' },
          { label: 'Backend', value: 'Node.js, Express.js, REST APIs' },
          { label: 'Database & Tools', value: 'PostgreSQL, MongoDB, Git' },
        ].map((skill, i) => (
          <p key={i} className="text-sm sm:text-sm text-gray-700 leading-snug">
            <span className="font-medium">{skill.label}:</span> {skill.value}
          </p>
        ))}
      </div>
    </div>

    {/* Projects (fully visible – no blur) */}
    <div className="pt-3 border-t border-gray-200">
      <h4 className="text-sm sm:text-sm font-semibold uppercase tracking-wider text-gray-800 mb-1.5">
        Projects
      </h4>

      {/* Sample project 1 */}
      <div className="flex justify-between items-start gap-2 mb-1">
        <p className="text-sm sm:text-sm font-semibold text-gray-900 leading-snug">
          ResumeAI — Next.js, Gemini API, Supabase
        </p>
        <span className="text-xs sm:text-xs text-gray-500 flex-shrink-0 whitespace-nowrap">
          Jan 2025
        </span>
      </div>
      <ul className="list-disc list-inside text-sm sm:text-sm text-gray-700 space-y-0.5 pl-1">
        <li>Built a SaaS generating ATS-optimised resumes for 200+ students, reducing writing time by 95%</li>
        <li>Implemented Razorpay payments with HMAC verification and Supabase RLS for secure data isolation</li>
      </ul>

      {/* Sample project 2 (optional) */}
      <div className="flex justify-between items-start gap-2 mt-3 mb-1">
        <p className="text-sm sm:text-sm font-semibold text-gray-900 leading-snug">
          DevConnect — React, Firebase
        </p>
        <span className="text-xs sm:text-xs text-gray-500 flex-shrink-0 whitespace-nowrap">
          Aug 2024
        </span>
      </div>
      <ul className="list-disc list-inside text-sm sm:text-sm text-gray-700 space-y-0.5 pl-1">
        <li>Social platform for developers; real-time chat & collaboration, 1k+ active users</li>
        <li>Implemented OAuth, notifications, and responsive mobile-first design</li>
      </ul>
    </div>
  </div>

  {/* CTA bar – clean and professional */}
  <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200 bg-gray-50">
    <p className="text-sm font-medium text-gray-700 text-center sm:text-left">
      Your resume will look like this ↑
    </p>
    <Link
      href="/generate"
      className=" sm:w-auto text-center text-sm font-semibold px-5 py-2.5 rounded-lg border transition-colors " style={{backgroundColor:'bg-gray-900', color:'blue'}}
    >
      Generate mine →
    </Link>
  </div>
</div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// PRICING
// ─────────────────────────────────────────────
function PricingSection() {
  return (
    <section id="pricing" className="py-20 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            Pricing
          </span>
          <h2 className="text-xl sm:text-2xl mt-3 font-extrabold text-gray-900">
            Simple, honest pricing
          </h2>
          <p className="text-gray-500 mt-3 mb-2">
            No subscription. No hidden charges. Pay only when you download.
          </p>
        </div>

        

        <div
          className="p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6"
          style={{ background: '#dcfce7', color: '#166534' }}>
          <div>
            <p className="font-bold ">🎉 Limited time offer</p>
            <p className="text-sm  mt-0.5" style={{color:'#22c55e'}}>
              First 50 resumes · Free · ₹0
            </p>
          </div>
          <span
            className="text-xs font-bold px-3 py-1.5 rounded-full shrink-0"
            style={{ background: '#fef3c7', color: '#92400e' }}>
            Offer Ending Soon
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
          {/* Free */}
          <div className="rounded-2xl flex flex-col border-2 border-gray-200 bg-white" style={{padding:'20px'}}>
            <div className="mb-5">
              <p className="font-bold text-gray-900 text-xl mb-1">Free preview</p>
              <p className="text-4xl font-extrabold text-gray-900 mb-1">₹0</p>
              <p className="text-sm text-gray-500">See how your resume looks</p>
            </div>
            <ul className="space-y-3 mb-7 flex-1">
              {[
                { text: 'Fill complete 5-step form', check: true },
                { text: 'AI generates your resume', check: true },
                { text: 'See your ATS score', check: true },
                { text: 'Blurred preview only', check: false },
                { text: 'No PDF download', check: false },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={item.check
                      ? { background: '#dcfce7', color: '#16a34a' }
                      : { background: '#fee2e2', color: '#dc2626' }
                    }>
                    {item.check ? '✓' : '✕'}
                  </span>
                  <span className={item.check ? 'text-gray-700' : 'text-gray-400'} style={{marginLeft:'10px'}}>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/generate"
              className="block text-center border-2 font-bold py-3 mt-3 rounded-xl text-sm transition-colors hover:bg-gray-50"
              style={{ borderColor: '#d1d5db', color: '#374151' }}>
              Try for free →
            </Link>
          </div>

          {/* Paid */}
          <div
            className="rounded-2xl flex flex-col relative border-2 "
            style={{ background: '#1e1b4b', borderColor: '#4f46e5', padding:'20px'}}>
            {/* Badge */}
            


            <div className="mb-5 relative overflow-visible">
              <span className="font-bold text-xl mb-1" style={{ color: '#c7d2fe' }}>
                Pay per resume
              </span>
              <span
                style={{
                  position: 'absolute',
                  top: '-26px',              // -top-4
                  left: '-40px',             // right-4
                  padding: '4px 12px',       // py-2 px-5
                  borderRadius: '9999px',    // rounded-full
                  fontSize: '8px',          // text-xs
                  fontWeight: '700',         // font-bold
                  color: '#ffffff',          // text-white
                  boxShadow:
                    '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)', // shadow-xl
                  transform: 'rotate(-22deg)', // rotate-6
                  zIndex: 20,                // z-20
                  border: '2px solid #ffffff', // border-2 border-white
                  background: 'linear-gradient(135deg, #6366f1, #4338ca)',
                  display: 'inline-block',
                  letterSpacing: '0.3px',
                }}
              >
                ⭐ MOST POPULAR
              </span>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-extrabold text-white">₹49</span>
                <span className="text-lg line-through" style={{ color: '#6366f1' }}>₹499</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: '#16a34a', color: '#ffffff' }}>
                  90% OFF
                </span>
              </div>
              <p className="text-sm" style={{ color: '#a5b4fc' }}>One-time, no subscription</p>
            </div>

            <ul className="space-y-3 mb-7 flex-1">
              {[
                'ATS-optimised resume PDF',
                'Tailored cover letter PDF',
                'Saved to dashboard forever',
                'Re-download anytime, free',
                'Pay via UPI / card / net banking',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm text-white">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mr-2"
                    style={{ background: '#16a34a', color: '#ffffff' }}>
                    ✓
                  </span>
                  <span style={{marginLeft:'10px'}}>{item}</span>
                  
                </li>
              ))}
            </ul>

            <Link
              href="/generate"
              className="block text-center font-bold py-3 mt-3 rounded-xl text-base transition-all hover:-translate-y-0.5"
              style={{ background: '#4f46e5', color: '#ffffff' }}>
              Generate now →
            </Link>
          </div>
        </div>

        {/* Coming soon */}
        <div
          className="p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          style={{ background: '#f8fafc', borderColor: '#e2e8f0', marginTop:'20px'}}>
          <div>
            <p className="font-bold text-gray-900">Pro plan — coming soon</p>
            <p className="text-sm text-gray-500 mt-0.5">
              Unlimited resumes · 3 templates · LinkedIn bio · ₹199/month
            </p>
          </div>
          <span
            className="text-xs font-bold px-3 py-1.5 rounded-full flex-shrink-0"
            style={{ background: '#fef3c7', color: '#92400e' }}>
            Coming soon
          </span>
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// TESTIMONIALS
// ─────────────────────────────────────────────
function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Rahul K.',
      college: 'DTU, CSE 2025',
      placed: 'Placed at Zepto',
      quote: 'Got 6 interview calls within a week. ATS score went from 52 to 88. Worth every rupee.',
      initials: 'RK',
      avatarBg: '#4f46e5',
    },
    {
      name: 'Priya S.',
      college: 'VIT Vellore, IT 2024',
      placed: 'SDE at Juspay',
      quote: 'Used to spend 3 hours per resume. ResumeAI generated a better one in 30 seconds. Unbelievable.',
      initials: 'PS',
      avatarBg: '#7c3aed',
    },
    {
      name: 'Aman V.',
      college: 'NSIT Delhi, ECE 2025',
      placed: 'Intern at Swiggy',
      quote: 'Mujhe resume likhna bilkul nahi aata tha. Yeh tool ne sab kuch kar diya. 100% recommend.',
      initials: 'AV',
      avatarBg: '#0891b2',
    },
  ]

  return (
    <section className="py-20 px-4" style={{ background: '#f8fafc' }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            Student reviews
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-2 mb-2">
            Real results from real students
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3" style={{gap:'20px'}}>
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 flex flex-col border"
              style={{ borderColor: '#e2e8f0' }}>
              {/* Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array(5).fill(0).map((_, j) => (
                  <span key={j} className="text-lg" style={{ color: '#f59e0b' }}>★</span>
                ))}
              </div>

              {/* Quote */}
              <p className="text-sm text-gray-700 leading-relaxed mb-5 flex-1 italic">
                "{t.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: '#f1f5f9' }}>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ background: t.avatarBg }}>
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.college}</p>
                  <p className="text-xs font-semibold mt-0.5" style={{ color: '#16a34a' }}>
                    {t.placed}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// FAQ
// ─────────────────────────────────────────────
function FaqSection() {
  const faqs = [
    {
      q: 'Is the resume actually ATS optimised?',
      a: 'Yes. We use single-column layout, standard section headings (Education, Skills, Projects), no tables or images, and clean embeddable fonts. The AI also injects keywords from your target role naturally into bullet points.',
    },
    {
      q: "What if I don't like the output?",
      a: 'You see a preview before paying. You only pay ₹49 after you are satisfied. If you want changes, edit your form data and regenerate — still much cheaper than a freelancer.',
    },
    {
      q: 'Is my data safe and private?',
      a: 'Yes. Your data is stored in Supabase with Row Level Security — only you can access your own resumes. We never share or sell your data.',
    },
    {
      q: 'Do I need to pay again to re-download?',
      a: 'No. Once you pay ₹49, the resume is saved to your dashboard forever. Re-download as many times as you want, at no extra cost.',
    },
    {
      q: 'Can I use this for multiple job applications?',
      a: 'Yes. Each new target role can get its own optimised resume for ₹49 each. Our Pro plan (coming soon) will offer unlimited generations for ₹199/month.',
    },
    {
      q: "I'm not a CS student — will this work for me?",
      a: 'Yes. The tool works for ECE, Mechanical, Civil, IT, and any engineering branch. The AI adapts to your specific skills and target role.',
    },
  ]

  return (
    <section id="faq" className="py-20 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-bold tracking-widest uppercase mb-3 px-3 py-1 rounded-full"
            style={{ color: '#4f46e5', background: '#eef2ff' }}>
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Common questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group rounded-2xl border overflow-hidden"
              style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}>
              <summary
                className="flex items-center justify-between px-5 py-4 cursor-pointer font-semibold text-gray-900 text-sm select-none list-none hover:bg-indigo-50 transition-colors">
                <span>{faq.q}</span>
                <span
                  className="ml-3 flex-shrink-0 text-gray-400 transition-transform group-open:rotate-180"
                  style={{ fontSize: 18 }}>
                  ▾
                </span>
              </summary>
              <div
                className="px-5 pb-5 pt-1 text-sm text-gray-600 leading-relaxed border-t"
                style={{ borderColor: '#e2e8f0', background: '#ffffff' }}>
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// FINAL CTA BANNER
// ─────────────────────────────────────────────
function CtaBanner() {
  return (
    <section
      className="py-20 px-4"
      style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #4c1d95 100%)' }}>
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
          Your dream job starts with the right resume
        </h2>
        <p className="text-lg mb-8" style={{ color: '#c7d2fe' }}>
          ATS-optimised resume in 30 seconds. ₹49. No fluff.
        </p>
        <Link
          href="/generate"
          className="inline-block font-extrabold rounded-xl text-base transition-all hover:-translate-y-0.5"
          style={{ background: '#ffffff', color: '#1e1b4b' ,paddingRight:'30px',paddingLeft:'30px',paddingTop:'12px',paddingBottom:'12px'}}>
          Generate my resume now →
        </Link>
        <p className="text-sm mt-4" style={{ color: '#ffffhb' }}>
          Free preview · Pay only when satisfied · ₹49 to download
        </p>
      </div>
    </section>
  )
}