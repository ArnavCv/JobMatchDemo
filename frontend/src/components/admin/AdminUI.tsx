import clsx from 'clsx'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '../ui/Button'
import { Sheet } from '../ui/Sheet'

export function AdminPage({ title, subtitle, actions, children }: {
  title: string
  subtitle?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-2 pb-10 md:px-8 md:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, subtitle, action, className, children }: {
  title?: string
  subtitle?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={clsx('min-w-0 rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-bold">{title}</h2>}
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatTile({ icon: Icon, label, value, note }: {
  icon: LucideIcon
  label: string
  value: ReactNode
  note?: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-[20px] bg-surface p-4 shadow-card ring-1 ring-line/60 md:p-5">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted">
        <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon className="size-3.5" /></span>
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
      {note && <p className="mt-0.5 truncate text-xs text-muted">{note}</p>}
    </div>
  )
}

/** Pill-shaped segmented control for filters and chart metrics. */
export function Segmented<T extends string>({ value, options, onChange, className }: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={clsx('inline-flex rounded-full bg-soft p-1', className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'h-8 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition',
            value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function ConfirmSheet({ open, title, children, confirmLabel, busy, onConfirm, onClose }: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="text-sm leading-relaxed text-muted">{children}</div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} loading={busy}>{confirmLabel}</Button>
      </div>
    </Sheet>
  )
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className={clsx(
      'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap',
      role === 'recruiter' ? 'bg-sky-50 text-sky-700' : 'bg-brand-50 text-brand-700',
    )}>
      {role === 'recruiter' ? 'Recruiter' : 'Job seeker'}
    </span>
  )
}

export const pct = (ratio: number) => `${Math.round(ratio * 100)}%`
