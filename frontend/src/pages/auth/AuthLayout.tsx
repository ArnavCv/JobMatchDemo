import { motion } from 'motion/react'
import { Heart, MapPin, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { infoNav } from '../../components/layout/nav'
import { Wordmark } from '../../components/layout/Wordmark'

/** Decorative card stack used on the auth screens. */
function PreviewStack() {
  return (
    <div className="relative mx-auto h-64 w-52 sm:h-80 sm:w-64">
      <div className="absolute inset-0 translate-x-6 rotate-6 rounded-3xl bg-white/40" />
      <motion.div
        className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-float"
        initial={{ rotate: -4, y: 10, opacity: 0 }}
        animate={{ rotate: -4, y: 0, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', damping: 18 }}
      >
        <div className="relative h-24 bg-gradient-to-br from-sky-400 to-indigo-400 sm:h-32">
          <span className="absolute top-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold">● 80% fit</span>
          <div className="absolute -bottom-6 left-4 grid size-12 place-items-center rounded-2xl bg-white text-lg font-extrabold text-indigo-500 shadow">T</div>
        </div>
        <div className="flex flex-1 flex-col px-4 pt-8 pb-4">
          <p className="text-base font-bold">Backend Engineer</p>
          <p className="flex items-center gap-1 text-xs text-muted"><MapPin className="size-3" /> TechCorp · Bengaluru</p>
          <div className="mt-3 flex flex-wrap gap-1">
            {['python', 'fastapi', 'docker'].map((s) => (
              <span key={s} className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-600">{s}</span>
            ))}
          </div>
          <div className="mt-auto flex justify-center gap-4">
            <span className="grid size-10 place-items-center rounded-full bg-white text-nope shadow-md"><X className="size-5" strokeWidth={3} /></span>
            <span className="grid size-10 place-items-center rounded-full bg-white text-like shadow-md"><Heart className="size-5" fill="currentColor" /></span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas md:flex-row">
      {/* Brand panel: a short hero on phones, the left half on desktop */}
      <section className="relative overflow-hidden bg-brand-gradient px-6 pt-[calc(env(safe-area-inset-top)+28px)] pb-14 text-white md:flex md:w-1/2 md:flex-col md:justify-center md:px-14 md:py-12 lg:px-20">
        <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-white/10" />
        <div className="relative">
          <span className="text-3xl font-extrabold tracking-tight md:text-4xl">JobMatch</span>
          <h1 className="mt-3 max-w-md text-xl leading-snug font-bold md:mt-6 md:text-4xl md:leading-tight">
            Hiring that works both ways.
          </h1>
          <p className="mt-2 hidden max-w-md text-white/85 md:block md:text-lg">
            Swipe on roles you'd actually take. Recruiters swipe back. When the interest is mutual, you connect.
          </p>
        </div>
        <div className="relative mt-12 hidden md:block"><PreviewStack /></div>
      </section>

      {/* Form */}
      <section className="relative -mt-8 flex flex-1 flex-col rounded-t-[32px] bg-canvas px-6 pt-8 md:mt-0 md:items-center md:justify-center md:rounded-none md:px-12">
        <div className="w-full max-w-sm md:mx-auto">
          <div className="mb-1 hidden md:block"><Wordmark className="text-lg" /></div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-1 mb-7 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
        <div className="mt-auto flex justify-center gap-5 pt-10 pb-[calc(env(safe-area-inset-bottom)+20px)] text-xs text-muted md:mt-12 md:pt-0">
          {infoNav.map((item) => <Link key={item.to} to={item.to} className="hover:text-ink">{item.label}</Link>)}
        </div>
      </section>
    </div>
  )
}
