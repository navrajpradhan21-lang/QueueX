import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CircleDashed, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import { getGoogleSignInError } from '@/lib/googleAuth'
import { useDispatch } from 'react-redux'
import { googleSignIn } from '@/store/userSlice'

const SignIn = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [previewMessage, setPreviewMessage] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleError, setGoogleError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setPreviewMessage('This is a design preview. Connect an authentication provider to sign in.')
  }

  const handleGoogleSignIn = async () => {
    setGoogleError('')
    setGoogleLoading(true)
    try {
      await dispatch(googleSignIn()).unwrap()
      navigate('/')
    } catch (error) {
      setGoogleError(getGoogleSignInError(error))
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900 lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-800 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div aria-hidden="true" className="absolute -right-32 top-10 size-[28rem] rounded-full bg-violet-400/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-40 -left-24 size-[30rem] rounded-full bg-sky-400/20 blur-3xl" />
        
        <Link to="/" className="relative inline-flex w-fit items-center gap-2.5 text-2xl font-extrabold tracking-tight" aria-label="QueueX home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15"><CircleDashed className="size-6" /></span>
          QueueX
        </Link>

        <div className="relative mx-auto w-full max-w-lg py-12">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-medium text-indigo-50 backdrop-blur">
            <Sparkles className="size-4" /> A little more time for you
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Your day has better things to do than wait.</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-indigo-100">Keep your place in line from anywhere. QueueX lets you know when it’s nearly your turn.</p>

          <div className="mt-10 rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl shadow-indigo-950/20 backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-indigo-100">Your next visit</p><p className="mt-1 font-semibold">Northside Clinic</p></div>
              <div className="rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold">In line</div>
            </div>
            <div className="my-5 border-t border-dashed border-white/25" />
            <div className="flex items-end justify-between gap-4"><div><p className="text-sm text-indigo-100">Your token</p><p className="mt-1 text-5xl font-extrabold tracking-tight">A-24</p></div><div className="pb-1 text-right"><p className="text-2xl font-bold">5 ahead</p><p className="mt-1 text-sm text-indigo-100">About 15 minutes</p></div></div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-indigo-950/30"><div className="h-full w-3/5 rounded-full bg-gradient-to-r from-sky-300 to-emerald-300" /></div>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-indigo-100"><span className="inline-flex items-center gap-2"><Check className="size-4" /> Live queue updates</span><span className="inline-flex items-center gap-2"><Check className="size-4" /> No crowded waiting rooms</span></div>
        </div>
        <p className="relative text-sm text-indigo-200">© 2026 QueueX. Spend your time your way.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 lg:hidden"><CircleDashed className="size-6 text-indigo-600" />QueueX</Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"><ArrowLeft className="size-4" /><span className="hidden sm:inline">Back to home</span><span className="sm:hidden">Home</span></Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[.16em] text-indigo-600">Welcome back</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Sign in to QueueX</h2>
            <p className="mt-3 leading-6 text-slate-500">Enter your details to continue to your account.</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
              <div className="relative"><Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" /></div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-3"><label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</label><span className="text-xs font-medium text-slate-400">Forgot password? Set up after connecting auth</span></div>
              <div className="relative"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" /><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">{showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}</button></div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600"><input type="checkbox" name="remember" className="size-4 rounded border-slate-300 accent-indigo-600 focus:ring-indigo-500" />Remember me on this device</label>
            <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25">Sign in <ArrowRight className="size-4" /></button>
            {previewMessage && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">{previewMessage}</p>}
          </form>

          <div className="my-7 flex items-center gap-4"><span className="h-px flex-1 bg-slate-200" /><span className="text-xs font-medium uppercase tracking-wider text-slate-400">Or continue with</span><span className="h-px flex-1 bg-slate-200" /></div>
          <button type="button" onClick={handleGoogleSignIn} disabled={googleLoading} className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15 disabled:cursor-wait disabled:opacity-60">
            <span aria-hidden="true" className="text-lg font-bold text-[#4285F4]">G</span>{googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>
          {googleError && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700">{googleError}</p>}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4"><p className="text-sm font-semibold text-slate-800">New to QueueX?</p><p className="mt-1 text-sm leading-5 text-slate-600">Account creation will be available when sign-in is connected.</p></div>
        </div>
        <p className="pb-2 text-center text-xs leading-5 text-slate-400">By continuing, you agree to QueueX’s Terms of Service and Privacy Policy.</p>
      </section>
    </main>
  )
}

export default SignIn
