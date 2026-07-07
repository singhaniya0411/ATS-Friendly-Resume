'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function SignupForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const next = searchParams.get('next') || '/generate'
  const supabase = createClient()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [verificationSent, setVerificationSent] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push(next)
    })
  }, [])

  async function handleGoogleSignup() {
    setGoogleLoading(true)
    setError('')
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${next}`,
      },
    })
    if (authError) {
      setError(authError.message)
      setGoogleLoading(false)
    }
  }

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email || !password) return

    // Password strength check
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name.trim(),
        },
        // Supabase sends verification email to this address
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${next}`,
      },
    })

    if (authError) {
      if (authError.message.includes('already registered')) {
        setError('This email is already registered. Sign in instead.')
      } else {
        setError(authError.message)
      }
      setLoading(false)
      return
    }

    // If user exists but email not confirmed — tell them to check email
    if (data.user && !data.session) {
      // Email verification required
      setVerificationSent(true)
      setLoading(false)
      return
    }

    // If email confirmation is disabled in Supabase — user is logged in directly
    if (data.session) {
      router.push(next)
    }
  }

  // ─── Verification sent screen ───
  if (verificationSent) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4"
        style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #ffffff 50%, #f5f3ff 100%)' }}>
        <div className="w-full max-w-sm text-center">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <div className="text-5xl mb-4">📧</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Verify your email
            </h2>
            <p className="text-sm text-gray-600 mb-2">
              We sent a verification link to
            </p>
            <p className="text-sm font-semibold text-gray-900 mb-4">{email}</p>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Click the link in the email to activate your account.
              The link expires in 1 hour.
            </p>

            {/* What this means for fake emails */}
            <div className="text-xs text-left p-3 rounded-xl mb-4"
              style={{ background: '#fef3c7', color: '#92400e' }}>
              ⚠️ If you entered a wrong email address, you won&apos;t receive the link and
              won&apos;t be able to sign in. Please use a real email you can access.
            </div>

            <p className="text-xs text-gray-400">
              Didn&apos;t receive it? Check your spam folder.
            </p>

            <button
              onClick={() => {
                setVerificationSent(false)
                setPassword('')
              }}
              className="mt-4 text-sm font-medium"
              style={{ color: '#4f46e5' }}>
              ← Use a different email
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #ffffff 50%, #f5f3ff 100%)' }}>
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: '#4f46e5' }}>
              <span className="text-white text-xl font-bold">R</span>
            </div>
            <span className="text-xl font-bold text-gray-900">ResumeAI</span>
          </Link>
          <p className="text-sm text-gray-500 mt-2">Create your free account</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          {error && (
            <div className="mb-4 p-3 rounded-xl border text-sm"
              style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }}>
              {error}
              {error.includes('already registered') && (
                <Link href={`/login?next=${next}`}
                  className="block mt-1 font-semibold underline"
                  style={{ color: '#4f46e5' }}>
                  Go to sign in →
                </Link>
              )}
            </div>
          )}

          {/* Google signup */}
          <button
            onClick={handleGoogleSignup}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-all mb-4"
            style={{ borderColor: '#d1d5db' }}>
            {googleLoading ? (
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            {googleLoading ? 'Redirecting...' : 'Continue with Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or sign up with email</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Signup form */}
          <form onSubmit={handleEmailSignup} className="space-y-3">
            <div>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your Full name"
                required
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-gray-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-xs text-gray-400 mt-1 ml-1">
                A verification email will be sent here
              </p>
            </div>
            <div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password (min 8 characters)"
                required
                minLength={8}
                className="w-full text-gray-600 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold py-2.5 rounded-xl text-sm text-white disabled:opacity-50 transition-all"
              style={{ background: '#4f46e5' }}>
              {loading ? 'Creating account...' : 'Create account →'}
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-3">
            By signing up you agree to our terms of service.
          </p>

          {/* Link to login */}
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link href={`/login?next=${next}`}
              className="font-semibold"
              style={{ color: '#4f46e5' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}