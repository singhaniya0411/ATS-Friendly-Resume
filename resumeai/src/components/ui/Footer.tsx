import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12 px-4 mt-auto">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3" style={{marginTop:'24px'}}>
              <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">R</span>
              </div>
              <span className="font-bold text-white">ResumeAI</span>
            </div>
            <p className="text-sm leading-relaxed">
              ATS-ready resume in 30 seconds.
              Built for Indian engineering students.
            </p>
            <p className="text-xs mt-3 text-gray-500">
              Made with ❤️ by a CS student, for CS students 🇮🇳
            </p>
          </div>

          {/* Product links */}
          <div>
            <p className="text-sm font-semibold text-white mb-3 mt-3">Product</p>
            <ul className="space-y-1 text-sm">
              <li><Link href="/generate" className="hover:text-white transition-colors">Generate Resume</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">My Resumes</Link></li>
              <li><Link href="/#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-white transition-colors">How it works</Link></li>
            </ul>
          </div>

          {/* Support links */}
          <div>
            <p className="text-sm font-semibold text-white mb-3 mt-3">Support</p>
            <ul className="space-y-1 text-sm">
              <li><Link href="/#faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li>
                <a
                  href="https://wa.me/918882789556?text=Hi%2C+I+need+help+with+ResumeAI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Support
                </a>
              </li>
              <li>
                <a href="mailto:vishalsinghaniya000@gmail.com" className="hover:text-white transition-colors">
                  Email Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-center sm:text-left">
            <p>© 2025 ResumeAI.</p> 
            <p>All rights reserved.</p>
          </div>
          

          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>

      </div>
    </footer>
  )
}