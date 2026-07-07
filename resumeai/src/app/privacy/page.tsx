import Link from 'next/link'
import Navbar from '@/components/ui/Navbar'
import Footer from '@/components/ui/Footer'

export const metadata = {
  title: 'Privacy Policy — ResumeAI',
  description: 'Privacy Policy for ResumeAI — how we collect, use, and protect your data.',
}

export default function PrivacyPage() {
  const lastUpdated = 'July 7, 2025'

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
              Privacy Policy
            </h1>
            <p className="text-sm text-gray-500">
              Last updated: {lastUpdated}
            </p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-8">

            {/* Intro */}
            <div>
              <p className="text-sm text-gray-600 leading-relaxed mb-8">
                ResumeAI (`we`, `our`, or `us`) is committed to protecting your privacy.
                This Privacy Policy explains how we collect, use, disclose, and safeguard
                your information when you use our website and services at{' '}
                <span className="font-medium text-gray-900">resumeai.in</span> (`Service`).
                Please read this policy carefully. If you disagree with its terms, please
                discontinue use of our Service.
              </p>
            </div>

            <Section title="1. Information We Collect">
              <SubSection title="1.1 Information you provide directly">
                <ul className="space-y-1.5 text-sm text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li><span className="font-medium text-gray-800">Account information:</span> Your name, email address, and password when you create an account.</li>
                  <li><span className="font-medium text-gray-800">Profile data:</span> Your educational qualifications, skills, work experience, and projects that you enter into our resume builder form.</li>
                  <li><span className="font-medium text-gray-800">Job descriptions:</span> Any job descriptions you paste into our tool for resume tailoring.</li>
                  <li><span className="font-medium text-gray-800">Payment information:</span> We do not store your card or UPI details. Payments are processed by Razorpay. We only store payment confirmation IDs.</li>
                  <li><span className="font-medium text-gray-800">Communications:</span> Messages you send us via email or WhatsApp support.</li>
                </ul>
              </SubSection>

              <SubSection title="1.2 Information collected automatically">
                <ul className="space-y-1.5 text-sm text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li>Browser type and version, operating system</li>
                  <li>IP address and approximate location (country/city level only)</li>
                  <li>Pages visited, time spent, and features used within our Service</li>
                  <li>Referring website or source</li>
                  <li>Device type (mobile, desktop, tablet)</li>
                </ul>
              </SubSection>

              <SubSection title="1.3 Information from third parties">
                <ul className="space-y-1.5 text-sm text-gray-600 mb-6" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                  <li><span className="font-medium text-gray-800">Google OAuth:</span> If you sign in with Google, we receive your name, email address, and profile picture from Google.</li>
                  <li><span className="font-medium text-gray-800">Razorpay:</span> We receive payment confirmation status and transaction IDs from Razorpay.</li>
                </ul>
              </SubSection>
            </Section>

            <Section title="2. How We Use Your Information" >
              <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>To provide our core service — generating ATS-optimised resumes and cover letters using AI</li>
                <li>To create and manage your account</li>
                <li>To process payments and send payment confirmations</li>
                <li>To send your generated resume PDF to your email address</li>
                <li>To allow you to access and re-download your previously generated resumes from your dashboard</li>
                <li>To improve our AI prompts and resume quality based on aggregated, anonymised usage patterns</li>
                <li>To send transactional emails (payment receipts, resume delivery)</li>
                <li>To respond to your support queries</li>
                <li>To detect and prevent fraud or misuse of our Service</li>
              </ul>
              <p className="text-sm text-gray-600 mt-3 mb-8">
                We do <span className="font-medium text-gray-900">not</span> use your personal
                resume data to train AI models. Your form data is used solely to generate
                your resume in that session.
              </p>
            </Section>

            <Section title="3. How We Share Your Information">
              <p className="text-sm text-gray-600 mb-3">
                We do not sell, trade, or rent your personal information to third parties.
                We share data only in the following limited circumstances:
              </p>
              <ul className="space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>
                  <span className="font-medium text-gray-800">Google Gemini API:</span> Your
                  form data (name, skills, projects, etc.) is sent to Google&apos;s Gemini API
                  to generate resume content. This is governed by{' '}
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer"
                    className="underline" style={{ color: '#4f46e5' }}>
                    Google&apos;s Privacy Policy
                  </a>.
                </li>
                <li>
                  <span className="font-medium text-gray-800">Supabase:</span> Our database
                  provider stores your account data and generated resumes securely on
                  servers located in the Asia Pacific region.
                </li>
                <li>
                  <span className="font-medium text-gray-800">Razorpay:</span> Our payment
                  processor. Razorpay processes your payment details directly and is
                  PCI-DSS compliant. We never see your full card or UPI credentials.
                </li>
                <li>
                  <span className="font-medium text-gray-800">Resend:</span> Our email
                  delivery provider, used to send you your resume PDF and payment
                  confirmation.
                </li>
                <li>
                  <span className="font-medium text-gray-800">Legal requirements:</span> We
                  may disclose your information if required to do so by law, court order,
                  or governmental authority.
                </li>
              </ul>
            </Section>

            <Section title="4. Data Storage and Security">
              <ul className="space-y-2 text-sm mb-8 text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li>Your data is stored in Supabase (PostgreSQL) with Row Level Security (RLS) enabled — meaning only you can access your own resumes and account data.</li>
                <li>All data is transmitted over HTTPS/TLS encryption.</li>
                <li>Passwords are hashed using industry-standard bcrypt and are never stored in plain text.</li>
                <li>We implement access controls so that only authorised systems can access production data.</li>
                <li>While we take reasonable security measures, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.</li>
              </ul>
            </Section>

            <Section title="5. Data Retention">
              <ul className="space-y-2 text-sm text-gray-600 mb-8" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li><span className="font-medium text-gray-800">Account data:</span> Retained as long as your account is active.</li>
                <li><span className="font-medium text-gray-800">Generated resumes:</span> Retained indefinitely so you can re-download them at any time. You may delete them from your dashboard.</li>
                <li><span className="font-medium text-gray-800">Payment records:</span> Retained for 7 years as required by Indian tax law (GST compliance).</li>
                <li><span className="font-medium text-gray-800">Deleted accounts:</span> Upon account deletion, your personal data and resumes are permanently deleted within 30 days.</li>
              </ul>
            </Section>

            <Section title="6. Your Rights">
              <p className="text-sm text-gray-600 mb-3">
                You have the following rights regarding your personal data:
              </p>
              <ul className="mb-8 space-y-2 text-sm text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li><span className="font-medium text-gray-800">Access:</span> You can view all your generated resumes from your dashboard at any time.</li>
                <li><span className="font-medium text-gray-800">Correction:</span> You can update your account information from your profile settings.</li>
                <li><span className="font-medium text-gray-800">Deletion:</span> You can delete individual resumes from your dashboard. To delete your entire account and all associated data, email us at <span className="font-medium text-gray-800">support@resumeai.in</span>.</li>
                <li><span className="font-medium text-gray-800">Data portability:</span> You can download your generated resume PDFs at any time.</li>
                <li><span className="font-medium text-gray-800">Opt-out:</span> You can opt out of non-transactional emails by contacting us. Note that transactional emails (payment receipts, resume delivery) cannot be opted out of.</li>
              </ul>
            </Section>

            <Section title="7. Cookies">
              <p className="text-sm text-gray-600 mb-3">
                We use the following cookies:
              </p>
              <ul className="space-y-2 text-sm text-gray-600" style={{listStyle:'disc outside none',paddingLeft:'28px'}}>
                <li><span className="font-medium text-gray-800">Authentication cookies:</span> Set by Supabase to keep you logged in. These are essential and cannot be disabled.</li>
                <li><span className="font-medium text-gray-800">Session storage:</span> We use browser sessionStorage (not cookies) to temporarily save your resume form progress so you don&apos;t lose data if you refresh the page. This data is cleared when you close the browser tab.</li>
              </ul>
              <p className="text-sm text-gray-600 mt-3 mb-8">
                We do not use tracking cookies, advertising cookies, or third-party analytics
                cookies beyond what is described above.
              </p>
            </Section>

            <Section title="8. Children's Privacy">
              <p className="text-sm text-gray-600 mb-8">
                Our Service is intended for users who are 18 years of age or older. We do
                not knowingly collect personal information from anyone under 18. If you are
                under 18, please do not use our Service. If we learn we have collected
                information from someone under 18, we will delete it promptly.
              </p>
            </Section>

            <Section title="9. Third-Party Links">
              <p className="text-sm text-gray-600 mb-8">
                Our Service may contain links to third-party websites (such as LinkedIn,
                GitHub, Naukri, or company career pages). We are not responsible for the
                privacy practices of these sites. We encourage you to review their privacy
                policies before providing any information to them.
              </p>
            </Section>

            <Section title="10. Changes to This Policy">
              <p className="text-sm text-gray-600 mb-8">
                We may update this Privacy Policy from time to time. We will notify you
                of significant changes by sending an email to your registered address or
                by displaying a notice on our website. Your continued use of the Service
                after any changes constitutes your acceptance of the updated policy.
              </p>
            </Section>

            <Section title="11. Contact Us">
              <p className="text-sm text-gray-600">
                For any privacy-related questions, requests, or concerns, please contact us:
              </p>
              <div className="mt-3 p-4 rounded-xl text-sm" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <p className="font-medium text-gray-900">ResumeAI</p>
                <p className="text-gray-600 mt-1">Email: <a href="mailto:support@resumeai.in" style={{ color: '#4f46e5' }}>vishalsinghaniya000@gmail.com</a></p>
                <p className="text-gray-600">India</p>
              </div>
            </Section>

          </div>

          {/* Bottom nav */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <Link href="/terms" style={{ color: '#4f46e5' }} className="font-medium mb-8">
              Terms of Service →
            </Link>
            <Link href="/" style={{ color: '#4f46e5' }} className="font-medium mb-8">
              ← Back to ResumeAI
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

// ─── Helper components ───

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