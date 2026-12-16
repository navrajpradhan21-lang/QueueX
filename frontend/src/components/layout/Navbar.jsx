import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CircleDashed } from 'lucide-react'

const Navbar = () => (
  <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
    <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
      <Link to="/" className="inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900" aria-label="QueueX home">
        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><CircleDashed className="size-5" /></span>
        Queue<span className="-ml-2 text-indigo-600">X</span>
      </Link>
      <div className="flex items-center gap-3 sm:gap-7">
        <a href="#features" className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 sm:inline">Features</a>
        <a href="#how-it-works" className="hidden text-sm font-medium text-slate-600 transition hover:text-indigo-600 sm:inline">How it works</a>
        <Link to="/signin" className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">Sign in <ArrowUpRight className="size-4" /></Link>
      </div>
    </nav>
  </header>
)

export default Navbar
