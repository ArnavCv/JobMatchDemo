import clsx from 'clsx'
import { Heart, Info, X } from 'lucide-react'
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
      className={clsx('grid place-items-center rounded-full bg-surface shadow-float transition-opacity disabled:opacity-40', className)}
    >
      {children}
    </motion.button>
  )
}

export function ActionBar({ onPass, onLike, onInfo, disabled }: {
  onPass: () => void; onLike: () => void; onInfo?: () => void; disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-center gap-5">
      <RoundButton onClick={onPass} label="Pass" disabled={disabled} className="size-16 text-nope">
        <X className="size-8" strokeWidth={3} />
      </RoundButton>
      {onInfo && (
        <RoundButton onClick={onInfo} label="Details" disabled={disabled} className="size-12 text-sky-500">
          <Info className="size-6" strokeWidth={2.4} />
        </RoundButton>
      )}
      <RoundButton onClick={onLike} label="Like" disabled={disabled} className="size-16 text-like">
        <Heart className="size-8" fill="currentColor" strokeWidth={0} />
      </RoundButton>
    </div>
  )
}
