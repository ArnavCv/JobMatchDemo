import clsx from 'clsx'
import { CircleCheck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { mediaUrl } from '../../lib/api'
import { gradientFor, type Entry } from '../../lib/format'

export interface FactItem { icon: LucideIcon; label: string | null | undefined }

/** Small icon + text pills: work mode, salary, experience... Empty values are skipped. */
export function Facts({ items, className, dark }: { items: FactItem[]; className?: string; dark?: boolean }) {
  const shown = items.filter((i) => i.label)
  if (!shown.length) return null
  return (
    <div className={clsx('flex flex-wrap gap-1.5', className)}>
      {shown.map(({ icon: Icon, label }) => (
        <span
          key={label}
          className={clsx(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
            dark ? 'bg-white/20 text-white backdrop-blur' : 'bg-soft text-ink/80',
          )}
        >
          <Icon className="size-3.5 opacity-70" />{label}
        </span>
      ))}
    </div>
  )
}

export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h4 className="mb-2.5 text-xs font-bold tracking-wider text-subtle uppercase">{title}</h4>
      {children}
    </section>
  )
}

/** Experience / education list with a thin rail, LinkedIn style. */
export function Timeline({ entries, icon: Icon }: { entries: Entry[]; icon: LucideIcon }) {
  return (
    <ol className="space-y-4">
      {entries.map((e, i) => (
        <li key={i} className="relative flex gap-3">
          <div className="flex flex-col items-center">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-4" /></span>
            {i < entries.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
          </div>
          <div className="min-w-0 pb-1">
            <p className="text-sm leading-snug font-semibold">{e.title}</p>
            {e.org && <p className="text-sm text-ink/80">{e.org}</p>}
            {e.dates && <p className="text-xs text-muted">{e.dates}</p>}
            {e.note && <p className="mt-1 text-sm leading-relaxed text-muted">{e.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Bullets({ items, check }: { items: string[]; check?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-[15px] leading-relaxed text-ink/85">
          {check
            ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-like" />
            : <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-500" />}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Banner image, or a soft gradient keyed to the name when there's no upload. */
export function Cover({ src, seed, className, children }: { src?: string | null; seed?: string | null; className?: string; children?: ReactNode }) {
  return (
    <div className={clsx('relative shrink-0 overflow-hidden', !src && `bg-gradient-to-br ${gradientFor(seed)}`, className)}>
      {src ? (
        <img src={mediaUrl(src)} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
      ) : (
        <>
          <div className="pointer-events-none absolute -top-10 -left-10 size-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -right-8 -bottom-16 size-48 rounded-full bg-white/10" />
        </>
      )}
      {children}
    </div>
  )
}
