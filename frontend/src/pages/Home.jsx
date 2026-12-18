import React from 'react'
import { useSelector } from 'react-redux'
import { ArrowDown, ArrowRight, Bell, ChartNoAxesColumnIncreasing, Clock3, MapPin, Radio, ShieldCheck, Smartphone, Users } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import { Navigate, useNavigate } from 'react-router-dom'

const features = [
  { icon: Smartphone, title: 'Join from anywhere', text: 'Take a place in line from your phone, wherever you are.' },
  { icon: Radio, title: 'See your place live', text: 'Follow the queue as it moves, with clear updates along the way.' },
  { icon: Bell, title: 'Arrive at the right time', text: 'Get notified when your turn is getting close.' },
]

const steps = [
  { number: '01', title: 'Find a queue', text: 'Choose a nearby business and check its current wait.' },
  { number: '02', title: 'Claim your spot', text: 'Join in a tap and get your place in line.' },
  { number: '03', title: 'Make time yours', text: 'Keep an eye on your turn and arrive when it matters.' },
]

const Home = () => {
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.user)
  const handlePrimaryAction = () => user
    ? navigate('/continue')
    : window.location.assign('/signin')

  return (
    <div className="min-h-screen overflow-hidden bg-[#f8fafc] text-slate-900">
    <Navbar />
    <main>
      <section className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-24">
        <div className="absolute -left-40 top-10 -z-0 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3.5 py-2 text-sm font-medium text-indigo-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> A better way to wait
          </div>
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">Skip the wait.<br /><span className="text-indigo-600">Own your time.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Join a queue from anywhere and watch your place move. Head over when it is nearly your turn.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className="h-12 rounded-xl bg-indigo-600 px-6 text-base
             text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700" 
             onClick={handlePrimaryAction}>{user ? 'Continue' : 'Get started'} <ArrowRight className="ml-2 size-4" />
             </Button>
            <a href="#features" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700">Explore features <ArrowDown className="size-4" /></a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-indigo-600" /> No more crowded waiting rooms</span>
            <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-indigo-600" /> Your time stays yours</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:ml-auto">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-violet-200/60 blur-2xl" />
          <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full bg-sky-200/70 blur-2xl" />
          <div className="relative rounded-[2rem] border border-white/80 bg-white/70 p-3 shadow-2xl shadow-indigo-900/10 backdrop-blur-xl">
            <div className="rounded-[1.5rem] bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 p-6 text-white sm:p-8">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium text-indigo-100">Your queue</p><p className="mt-1 text-lg font-semibold">Northside Clinic</p></div>
                <div className="rounded-xl bg-white/15 p-3"><MapPin className="size-5" /></div>
              </div>
              <div className="mt-10 text-center"><p className="text-sm text-indigo-100">Your token</p><p className="mt-1 text-7xl font-extrabold tracking-tight sm:text-8xl">A-24</p><div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1.5 text-sm font-medium text-emerald-100"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" /> Now serving A-19</div></div>
              <div className="my-7 border-t border-dashed border-indigo-300/60" />
              <div className="flex items-center justify-between gap-3"><div><p className="text-2xl font-bold">5 ahead</p><p className="mt-1 text-sm text-indigo-100">You’re moving up the line</p></div><div className="rounded-2xl bg-white/10 px-4 py-3 text-center"><Clock3 className="mx-auto size-5 text-indigo-100" /><p className="mt-1 text-sm font-semibold">~15 min</p></div></div>
              <div className="mt-7 h-2 overflow-hidden rounded-full bg-indigo-950/25"><div className="h-full w-3/5 rounded-full bg-linear-to-r from-sky-300 to-emerald-300" /></div>
            </div>
          </div>
          <div className="absolute -bottom-5 -right-3 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl shadow-slate-900/10 sm:-right-7"><div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><Users className="size-5" /></div><div><p className="text-sm font-bold text-slate-900">Queue updated</p><p className="text-xs text-slate-500">Your place just moved up</p></div></div>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 border-y border-slate-200/70 bg-white/70 px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl"><div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[.18em] text-indigo-600">Less waiting, more living</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">A queue that works around you</h2><p className="mt-4 text-slate-600">Know where you stand and spend your time on what matters.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-900/5"><div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon className="size-5" /></div><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 leading-6 text-slate-600">{text}</p></article>)}</div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><p className="text-sm font-bold uppercase tracking-[.18em] text-indigo-600">Simple from the start</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Your next turn,<br />without the guesswork.</h2><p className="mt-4 max-w-md leading-7 text-slate-600">QueueX keeps the line clear, so you can plan your day with confidence.</p><div className="mt-7 flex items-center gap-3 text-sm font-medium text-slate-500"><ChartNoAxesColumnIncreasing className="size-5 text-indigo-600" /> A smoother experience for everyone</div></div>
          <div className="grid gap-4 sm:grid-cols-3">{steps.map(step => <article key={step.number} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><span className="text-sm font-bold text-indigo-600">{step.number}</span><h3 className="mt-8 text-lg font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p></article>)}</div>
        </div>
      </section>
    </main>
    <Footer />
    </div>
  )
}

export default Home
