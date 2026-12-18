import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CircleDashed, LogOut, UserRound, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { getGoogleSignInError } from '@/lib/googleAuth'
import { googleSignIn, logout } from '@/store/userSlice'

const GoogleMark = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
    <path fill="#4285F4" d="M23.49 12.27c0-.78-.07-1.53-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v2.96h3.87c2.26-2.08 3.57-5.15 3.57-8.6Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.93l-3.87-2.96c-1.08.72-2.46 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.26v3.05A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.25 14.29a7.2 7.2 0 0 1 0-4.58V6.66H1.26a12 12 0 0 0 0 10.68l3.99-3.05Z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.81l3.45-3.45A11.54 11.54 0 0 0 12 0 12 12 0 0 0 1.26 6.66l3.99 3.05C6.2 6.87 8.86 4.75 12 4.75Z" />
  </svg>
)

const Navbar = () => {
  const [modelOpen, setModelOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const dispatch = useDispatch()
  const { user, status } = useSelector((state) => state.user)

  const googleAuth = async () => {
    setLoading(true)
    setMessage('')
    try {
      await dispatch(googleSignIn()).unwrap()
      setModelOpen(false)
    } catch (error) {
      setMessage(getGoogleSignInError(error))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap()
      setProfileOpen(false)
    } catch (error) {
      setMessage(error.message || 'Could not sign out. Please try again.')
    }
  }

  const initials = (user?.name || user?.email || 'Q').slice(0, 1).toUpperCase()

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link to="/" className="inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900" aria-label="QueueX home">
            <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><CircleDashed className="size-5" /></span>
            Queue<span className="-ml-2 text-indigo-600">X</span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-7">
            <a href="#features" className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 sm:inline">Features</a>
            <a href="#how-it-works" className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 sm:inline">How it works</a>
            {user ? (
              <div className="relative">
                <button type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label="Open profile menu" className="flex size-10 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-100 bg-indigo-50 font-semibold text-indigo-700 transition hover:border-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  {user.photoURL ? <img src={user.photoURL} alt="" className="size-full object-cover" referrerPolicy="no-referrer" /> : user.name ? initials : <UserRound className="size-5" />}
                </button>
                {profileOpen && <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-900/10">
                  <div className="border-b border-slate-100 px-3 py-2"><p className="truncate text-sm font-semibold text-slate-900">{user.name || 'QueueX user'}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
                  {message && <p role="alert" className="px-3 py-2 text-xs text-rose-700">{message}</p>}
                  <button type="button" onClick={handleLogout} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"><LogOut className="size-4" />Sign out</button>
                </div>}
              </div>
            ) : <button type="button" disabled={status === 'restoring' || status === 'authenticating'} onClick={() => { setMessage(''); setModelOpen(true) }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60">{status === 'restoring' ? 'Loading…' : 'Sign in'} <ArrowUpRight className="size-4" /></button>}
          </div>
        </nav>
      </header>

      {modelOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setModelOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="signin-modal-title" className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl shadow-slate-950/20 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-bold uppercase tracking-[.16em] text-indigo-600">Welcome to QueueX</p><h2 id="signin-modal-title" className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Sign in to continue</h2><p className="mt-2 text-sm leading-6 text-slate-500">Use your Google account to save your place and manage your visits.</p></div>
              <button type="button" onClick={() => setModelOpen(false)} aria-label="Close sign-in dialog" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="size-5" /></button>
            </div>
            <button type="button" onClick={googleAuth} disabled={loading} className="mt-7 inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15 disabled:cursor-wait disabled:opacity-60">
              <GoogleMark />{loading ? 'Connecting to Google…' : 'Continue with Google'}
            </button>
            {message && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700">{message}</p>}
            <p className="mt-5 text-center text-xs leading-5 text-slate-400">By continuing, you agree to QueueX’s Terms of Service and Privacy Policy.</p>
          </section>
        </div>
      )}
    </>
  )
}

export default Navbar
