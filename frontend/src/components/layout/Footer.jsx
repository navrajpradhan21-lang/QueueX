import React from 'react'
import { Link } from 'react-router-dom'
import { CircleDashed } from 'lucide-react'

const Footer = () => (
  <footer className="relative isolate mt-8 overflow-hidden border-t border-white/60 bg-slate-900/5 px-5 py-8 backdrop-blur-2xl sm:px-8">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-indigo-100/60 via-white/50 to-violet-100/60" />
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
      <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-800"><CircleDashed className="size-5 text-indigo-600" />QueueX</Link>
      <p className="text-center text-sm text-slate-600">Spend less time waiting. Make more time yours.</p>
      <span className="text-sm text-slate-500">© 2026 QueueX</span>
    </div>
  </footer>
)

export default Footer
