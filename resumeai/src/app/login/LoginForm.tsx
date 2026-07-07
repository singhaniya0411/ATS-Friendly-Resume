'use client'
import { useEffect,useState } from "react"
import { useSearchParams,useRouter } from "next/navigation"
import { createClient} from '@/lib/supabase/client'
import Link from "next/link"
import { tr } from "zod/locales"
import { includes } from "zod"

export default function LoginForm(){
  const searchParams=useSearchParams()
  const router = useRouter()
  const next = searchParams.get('next') || '/generate'
  const supabase = createClient()

  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [loading,setLoading] = useState(false)
  const[googleLoading,setGoogleLoading] = useState(false)
  const [error,setError] = useState('')

  useEffect(()=>{
    const urlError = searchParams.get('error')
    if(urlError) {setError(decodeURIComponent(urlError))}

    supabase.auth.getSession().then(({data:{session}})=>{
      if(session){
        router.push(next)
      }
    })
  },[])

  async function handleGoogleLogin() {
    setGoogleLoading(true)
    setError('')
    const {error:authError} = await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:`${window.location.origin}/auth/callback?next=${next}`,},
    })

    if(authError){
      setError(authError.message)
      setGoogleLoading(false)
    }
  }

  async function handleEmailLogin(e:React.FormEvent) {
    e.preventDefault()
    if(!email || !password){
      return
    }
    setLoading(true)
    setError('')

    const {error:authError} = await supabase.auth.signInWithPassword({email,password})

    if(authError){
      if(authError.message,includes('Invlaids login credentials')){
        setError('Wrong email or password. New user? Sign up first.')
      } else if(authError.message.includes('Email not confirmed')){
        setError('Please verify your email first. Check your inbox for a confirmation link.')
      }else{
        setError(authError.message)
      }
      setLoading(false)
    }else{
      router.push(next)
    }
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
          <p className="text-sm text-gray-500 mt-2">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          {error && (
            <div className="mb-4 p-3 rounded-xl border text-sm"
              style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }}>
              {error}
            </div>
          )}

          {/* Google */}
          <button
            onClick={handleGoogleLogin}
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
            <span className="text-xs text-gray-400">or sign in with email</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Email/password */}
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 transition-colors text-gray-600"
              style={{ '--tw-ring-color': '#4f46e5' } as any}
            />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-600 focus:outline-none focus:ring-1 transition-colors"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold py-2.5 rounded-xl text-sm text-white disabled:opacity-50 transition-all"
              style={{ background: '#4f46e5' }}>
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          {/* Link to signup */}
          <p className="text-center text-sm text-gray-500 mt-4">
            New to ResumeAI?{' '}
            <Link href={`/signup?next=${next}`}
              className="font-semibold"
              style={{ color: '#4f46e5' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </main>
  )

}