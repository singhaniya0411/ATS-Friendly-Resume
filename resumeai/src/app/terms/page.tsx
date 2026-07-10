import Link from 'next/link'
import Navbar from '@/components/ui/Navbar'
import Footer from '@/components/ui/Footer'

export const metadata = {
  title: 'Terms of Service — ResumeAI',
  description: 'Terms of Service for ResumeAI — rules and guidelines for using our platform.',
}

export default function TermsPage() {
  const lastUpdated = 'July 7, 2026'

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-3xl mx-auto">

          {/* Header */}
          <div className="mb-10">
            <Link
              href="/"
              className="text-sm font-medium mb-6 inline-flex items-center gap-1"
              style={{ color: '#4f46e5' }}>
              ← Back to home
            </Link>
            <h1 className="text-3xl font-extrabold text-gray-900 mt-4 mb-2">
              Terms of Service
            </h1>
            <p className="text-sm text-gray-500">
              Last updated: {lastUpdated}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-8">

            {/* Intro */}
            <div>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                These Terms of Service (`Terms`) govern your access to and use of the
                ResumeAI website and services (`Service`) operated by ResumeAI (`we`,
                `our`, or `us`). By accessing or using our Service, you agree to be bound
                by these Terms. If you do not agree, do not use the Service.
              </p>
            </div>

            <Section title="1. Description of Service">
              <p className="text-sm text-gray-600">
                ResumeAI provides an AI-powered resume and cover letter generation service
                for engineering students and job seekers in India. Our Service uses Google
                Gemini AI to generate resume content based on information you provide.
                Generated resumes are delivered as downloadable PDF files.
              </p>
              <p className="text-sm text-gray-600 mt-3">
                The Service includes:
              </p>
              <ul className=" space-y-1.5 text-sm text-gray-600 mt-2 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>AI-generated ATS-optimised resume in PDF format</li>
                <li>AI-generated tailored cover letter in PDF format</li>
                <li>Job description matching and keyword gap analysis</li>
                <li>Resume dashboard to store and re-download past resumes</li>
                <li>Edit and regenerate functionality for paid resumes</li>
              </ul>
            </Section>

            <Section title="2. Eligibility">
              <ul className=" space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>You must be at least 18 years of age to use our Service.</li>
                <li>You must provide accurate and complete information when creating an account.</li>
                <li>You are responsible for maintaining the security of your account credentials.</li>
                <li>You may not create multiple accounts to circumvent any restrictions or pricing.</li>
                <li>One account per person. Accounts are non-transferable.</li>
              </ul>
            </Section>

            <Section title="3. Payments and Refunds">
              <SubSection title="3.1 Pricing">
                <ul className=" space-y-1.5 text-sm text-gray-600 " style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li>Our pay-per-use plan costs ₹49 per resume generation.</li>
                  <li>Payment is required to download the full resume and cover letter PDF.</li>
                  <li>Prices are inclusive of all applicable taxes where required.</li>
                  <li>We reserve the right to change pricing with 7 days notice via email or website notice.</li>
                </ul>
              </SubSection>

              <SubSection title="3.2 Payments">
                <ul className=" space-y-1.5 text-sm text-gray-600 " style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li>Payments are processed securely by Razorpay. We accept UPI, debit cards, credit cards, and net banking.</li>
                  <li>By making a payment, you authorise Razorpay to charge the specified amount to your selected payment method.</li>
                  <li>Payment is non-recurring for pay-per-use plans — you are only charged when you choose to download a resume.</li>
                </ul>
              </SubSection>

              <SubSection title="3.3 Refund Policy">
                <p className="text-sm text-gray-600 mb-2">
                  Due to the digital and AI-generated nature of our Service:
                </p>
                <ul className=" space-y-1.5 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li>All payments are generally non-refundable once a resume has been generated and payment processed.</li>
                  <li>If you experience a technical failure where payment was deducted but no resume was delivered, contact us within 48 hours at <span className="font-medium text-gray-800">vishalsinghaniya000@gmail.com</span> with your payment ID. We will issue a refund or regenerate your resume at no additional charge.</li>
                  <li>Refunds for dissatisfaction with AI output quality are at our sole discretion. We encourage you to view the free blurred preview before paying.</li>
                  <li>Refund requests must be made within 7 days of purchase.</li>
                </ul>
              </SubSection>
            </Section>

            <Section title="4. Acceptable Use">
              <p className="text-sm text-gray-600 mb-3">
                You agree to use our Service only for lawful purposes. You must not:
              </p>
              <ul className=" space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>Provide false, misleading, or fraudulent information in your resume (such as fake degrees, companies, or skills)</li>
                <li>Use our Service to generate resumes for other people commercially without their knowledge</li>
                <li>Attempt to reverse-engineer, scrape, or extract our AI prompts or system data</li>
                <li>Use automated bots or scripts to access our Service</li>
                <li>Share your account credentials with others or allow multiple people to use one account</li>
                <li>Attempt to circumvent payment by exploiting bugs or technical loopholes</li>
                <li>Upload or input content that is illegal, defamatory, or infringes third-party rights</li>
                <li>Use the Service in any way that could damage, disable, or impair it</li>
              </ul>
            </Section>

            <Section title="5. Intellectual Property">
              <SubSection title="5.1 Your content">
                <p className="text-sm text-gray-600">
                  You retain ownership of the personal data and information you input into
                  our Service (your name, education, skills, projects, etc.). By using our
                  Service, you grant us a limited, non-exclusive licence to process this
                  information solely for the purpose of generating your resume.
                </p>
              </SubSection>

              <SubSection title="5.2 Generated content">
                <p className="text-sm text-gray-600">
                  The resume and cover letter PDFs generated for you are yours to use freely
                  for your personal job applications. You may not resell, redistribute, or
                  claim copyright over the underlying AI generation system or templates.
                </p>
              </SubSection>

              <SubSection title="5.3 Our platform">
                <p className="text-sm text-gray-600 mb-8">
                  All other aspects of the Service — including the website design, code,
                  AI prompts, templates, branding, and the `ResumeAI` name — are our
                  exclusive property. You may not copy, reproduce, or create derivative
                  works without our written permission.
                </p>
              </SubSection>
            </Section>

            <Section title="6. AI-Generated Content Disclaimer">
              <div className="p-4 rounded-xl text-sm space-y-2 mb-8"
                style={{ background: '#fef3c7', border: '1px solid #fde68a' }}>
                <p className="font-semibold text-gray-800">Important: Please read carefully</p>
                <ul className=" space-y-1.5 text-gray-700" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li>Our resumes are generated by AI (Google Gemini). While we design our prompts carefully, AI can occasionally produce inaccurate, imprecise, or suboptimal content.</li>
                  <li>You are solely responsible for reviewing the generated resume for accuracy before using it in job applications.</li>
                  <li>Do not submit a resume without reviewing it. Inaccurate information in job applications is your responsibility.</li>
                  <li>We make no guarantee that using our resume will result in interviews, job offers, or any specific employment outcome.</li>
                  <li>ATS score and keyword analysis are estimates based on AI analysis — actual ATS results may vary by employer system.</li>
                </ul>
              </div>
            </Section>

            <Section title="7. Service Availability">
              <ul className=" space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>We aim to provide 99% uptime but cannot guarantee uninterrupted access to the Service.</li>
                <li>AI generation may occasionally fail or be slow due to high demand on Google&apos;s Gemini API, which is beyond our control.</li>
                <li>We reserve the right to perform maintenance, updates, or modifications that may temporarily affect availability.</li>
                <li>We are not liable for any loss caused by Service unavailability or AI generation failures.</li>
              </ul>
            </Section>

            <Section title="8. Limitation of Liability">
              <p className="text-sm text-gray-600 mb-3">
                To the maximum extent permitted by applicable Indian law:
              </p>
              <ul className=" space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>ResumeAI shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service.</li>
                <li>Our total liability to you for any claim arising from your use of the Service shall not exceed the amount you paid us in the 30 days preceding the claim.</li>
                <li>We are not responsible for any decisions made by employers or recruiters based on your AI-generated resume.</li>
                <li>We are not responsible for the practices or failures of third-party services (Razorpay, Google Gemini, Supabase) that we use to provide the Service.</li>
              </ul>
            </Section>

            <Section title="9. Indemnification">
              <p className="text-sm text-gray-600 mb-8">
                You agree to indemnify and hold harmless ResumeAI and its operators from
                any claims, damages, losses, or expenses (including legal fees) arising from:
                your use of the Service, your violation of these Terms, your violation of
                any third-party rights, or any false or misleading information you provided.
              </p>
            </Section>

            <Section title="10. Account Termination">
              <ul className=" space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>You may delete your account at any time by contacting us at <span className="font-medium text-gray-800">vishalsinghaniya000@gmail.com</span>.</li>
                <li>We may suspend or terminate your account immediately if you violate these Terms, attempt fraud, or misuse the Service.</li>
                <li>Upon termination, your access to paid resumes will be revoked. We recommend downloading all your resumes before deleting your account.</li>
                <li>Payment records are retained as required by law regardless of account deletion.</li>
              </ul>
            </Section>

            <Section title="11. Changes to Terms">
              <p className="text-sm text-gray-600 mb-8">
                We reserve the right to modify these Terms at any time. We will notify
                you of material changes by email or by posting a notice on our website
                at least 7 days before the changes take effect. Your continued use of
                the Service after the effective date constitutes acceptance of the
                updated Terms. If you do not agree with the changes, you must stop
                using the Service before they take effect.
              </p>
            </Section>

            <Section title="12. Entire Agreement">
              <p className="text-sm text-gray-600 mb-8">
                These Terms, together with our Privacy Policy, constitute the entire
                agreement between you and ResumeAI regarding your use of the Service
                and supersede any prior agreements.
              </p>
            </Section>

            <Section title="13. Contact">
              <p className="text-sm text-gray-600">
                For any questions about these Terms, please contact:
              </p>
              <div className="mt-3 p-4 rounded-xl text-sm"
                style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <p className="font-medium text-gray-900">ResumeAI</p>
                <p className="text-gray-600 mt-1">
                  Email:{' '}
                  <a href="mailto:support@resumeai.in" style={{ color: '#4f46e5' }}>
                    support@resumeai.in
                  </a>
                </p>
                <p className="text-gray-600">India</p>
              </div>
            </Section>

          </div>

          {/* Bottom nav */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm" >
            <Link href="/privacy" style={{ color: '#4f46e5', marginBottom:'28px'}} className="font-medium" >
              Privacy Policy →
            </Link>
            <Link href="/" style={{ color: '#4f46e5' ,marginBottom:'28px'}} className="font-medium">
              ← Back to ResumeAI
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-3 pb-2"
        style={{ borderBottom: '1.5px solid #e2e8f0' }}>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-800 mb-2">{title}</h3>
      {children}
    </div>
  )
}