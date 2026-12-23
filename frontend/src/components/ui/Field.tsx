import clsx from 'clsx'
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

const control =
  'w-full rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink placeholder:text-subtle outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100'

interface FieldProps {
  label: string
  hint?: ReactNode
  optional?: boolean
  children: ReactNode
}

export function Field({ label, hint, optional, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-ink">
        {label}
        {optional && <span className="text-xs font-medium text-subtle">Optional</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx(control, 'h-12', className)} {...rest} />
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx(control, 'min-h-28 py-3 leading-relaxed', className)} {...rest} />
}
