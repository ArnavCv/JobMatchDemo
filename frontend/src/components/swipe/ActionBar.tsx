import clsx from 'clsx'
import { Check, ChevronDown, Info, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'

function RoundButton({ onClick, label, className, children, disabled }: {
  onClick: () => void; label: string; className: string; children: ReactNode; disabled?: boolean
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      whileHover={{ scale: 1.06 }}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={clsx('grid place-items-center rounded-full shadow-float transition-[opacity,background-color,color] disabled:opacity-40', className)}
    >
      {children}
    </motion.button>
  )
}

export function ActionBar({ onPass, onLike, onInfo, disabled, infoOpen }: {
  onPass: () => void; onLike: () => void; onInfo?: () => void; disabled?: boolean
  /** Details are open: the middle button closes them */
  infoOpen?: boolean
}) {
  return (
    <div className="flex items-center justify-center gap-5">
      <RoundButton onClick={onPass} label="Pass" disabled={disabled} className="size-16 bg-surface text-nope">
        <X className="size-8" strokeWidth={3} />
      </RoundButton>
      {onInfo && (
        <RoundButton onClick={onInfo} label={infoOpen ? 'Hide details' : 'Details'} disabled={disabled} className={clsx('size-12', infoOpen ? 'bg-ink text-white' : 'bg-surface text-sky-500')}>
          {infoOpen ? <ChevronDown className="size-6" strokeWidth={2.4} /> : <Info className="size-6" strokeWidth={2.4} />}
        </RoundButton>
      )}
      <RoundButton onClick={onLike} label="Like" disabled={disabled} className="size-16 bg-surface text-like">
        <Check className="size-8" strokeWidth={3} />
      </RoundButton>
    </div>
  )
}
