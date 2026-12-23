import type { ReactNode } from 'react'

export function InfoHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-[28px] bg-brand-gradient px-6 py-10 text-white sm:px-10 sm:py-14">
      <div className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
      <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/10" />
      <div className="relative max-w-2xl">
        <p className="text-xs font-bold tracking-[0.2em] text-white/80 uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-3xl leading-tight font-extrabold sm:text-4xl">{title}</h1>
        {children && <div className="mt-3 text-white/90 sm:text-lg">{children}</div>}
      </div>
    </section>
  )
}
