import clsx from 'clsx'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={clsx('inline-block animate-spin rounded-full border-2 border-current border-r-transparent', className ?? 'size-6')}
      aria-label="Loading"
    />
  )
}

export function PageLoader() {
  return (
    <div className="grid h-full min-h-60 place-items-center text-brand-500">
      <Spinner className="size-8" />
    </div>
  )
}
