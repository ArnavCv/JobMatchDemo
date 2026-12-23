import { AnimatePresence, motion } from 'motion/react'
import { Heart } from 'lucide-react'

import { Avatar } from '../ui/Avatar'

interface Side { name: string; src?: string | null }

/** Full-screen "It's a match" moment after a mutual like. */
export function MatchCelebration({ open, me, them, themSquare, subtitle, onView, onClose }: {
  open: boolean
  me: Side
  them: Side
  themSquare?: boolean
  subtitle: string
  onView: () => void
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-brand-gradient px-8 text-center text-white"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          {/* Floating hearts */}
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute text-white/25"
              style={{ left: `${(i * 37) % 100}%`, fontSize: 14 + ((i * 7) % 22) }}
              initial={{ y: '110vh' }}
              animate={{ y: '-20vh' }}
              transition={{ duration: 5 + (i % 5), repeat: Infinity, delay: i * 0.35, ease: 'linear' }}
            >
              <Heart fill="currentColor" strokeWidth={0} />
            </motion.span>
          ))}

          <motion.h2
            className="relative text-5xl leading-none font-black tracking-tight italic sm:text-6xl"
            initial={{ scale: 0.4, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: -4, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
          >
            It's a match!
          </motion.h2>
          <motion.p className="relative mt-4 max-w-xs text-white/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
            {subtitle}
          </motion.p>

          <div className="relative my-12 flex items-center">
            <motion.div initial={{ x: -80, opacity: 0, rotate: -12 }} animate={{ x: 12, opacity: 1, rotate: -8 }} transition={{ type: 'spring', delay: 0.25 }}>
              <Avatar name={me.name} src={me.src} className="size-28 text-3xl ring-4 ring-white sm:size-32" />
            </motion.div>
            <motion.div
              className="z-10 grid size-14 place-items-center rounded-full bg-white text-brand-500 shadow-lg"
              initial={{ scale: 0 }} animate={{ scale: [0, 1.25, 1] }} transition={{ delay: 0.55, duration: 0.5 }}
            >
              <Heart className="size-7" fill="currentColor" strokeWidth={0} />
            </motion.div>
            <motion.div initial={{ x: 80, opacity: 0, rotate: 12 }} animate={{ x: -12, opacity: 1, rotate: 8 }} transition={{ type: 'spring', delay: 0.25 }}>
              <Avatar name={them.name} src={them.src} square={themSquare} className="size-28 text-3xl ring-4 ring-white sm:size-32" />
            </motion.div>
          </div>

          <motion.div className="relative flex w-full max-w-xs flex-col gap-3" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
            <button onClick={onView} className="h-13 rounded-full bg-white font-bold text-brand-600 shadow-lg active:scale-[0.98]">
              View match
            </button>
            <button onClick={onClose} className="h-13 rounded-full border-2 border-white/70 font-bold text-white active:scale-[0.98]">
              Keep swiping
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
