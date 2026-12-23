import clsx from 'clsx'

export function Wordmark({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={clsx('font-extrabold tracking-tight text-brand-gradient', className ?? 'text-2xl')}>
      {compact ? 'JM' : 'JobMatch'}
    </span>
  )
}
