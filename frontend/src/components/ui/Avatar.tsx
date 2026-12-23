import clsx from 'clsx'

import { mediaUrl } from '../../lib/api'
import { gradientFor, initials } from '../../lib/format'

interface Props {
  name: string | null | undefined
  src?: string | null
  className?: string
  square?: boolean
}

/** Photo if there is one, otherwise initials on a gradient picked from the name. */
export function Avatar({ name, src, className, square }: Props) {
  const shape = square ? 'rounded-2xl' : 'rounded-full'
  if (src) {
    return <img src={mediaUrl(src)} alt={name ?? ''} className={clsx('object-cover', shape, className ?? 'size-12')} draggable={false} />
  }
  return (
    <div
      className={clsx(
        'grid shrink-0 place-items-center bg-gradient-to-br font-bold text-white select-none',
        gradientFor(name), shape, className ?? 'size-12',
      )}
      aria-label={name ?? ''}
    >
      {initials(name)}
    </div>
  )
}
