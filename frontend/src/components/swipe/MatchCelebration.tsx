import { AnimatePresence, motion } from 'motion/react'
import { BriefcaseBusiness, Handshake } from 'lucide-react'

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
          {/* Briefcases scattered in the background, gently floating */}
          {Array.from({ length: 16 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute text-white/20"
              style={{ left: `${(i * 37 + 4) % 92}%`, top: `${(i * 53 + 6) % 92}%`, rotate: `${((i * 23) % 40) - 20}deg` }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, y: [0, -14, 0] }}
              transition={{
                opacity: { delay: 0.1 + i * 0.04, duration: 0.4 },
                scale: { delay: 0.1 + i * 0.04, duration: 0.4 },
                y: { duration: 3 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.1 },
              }}
            >
              <BriefcaseBusiness style={{ width: 18 + ((i * 7) % 22), height: 18 + ((i * 7) % 22) }} strokeWidth={1.6} />
            </motion.span>
          ))}

          <motion.h2
            className="relative text-4xl leading-none font-extrabold tracking-tight sm:text-5xl"
            initial={{ scale: 0.6, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18, delay: 0.1 }}
          >
            It's a match!
          </motion.h2>
          <motion.p className="relative mt-4 max-w-xs text-white/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
            {subtitle}
          </motion.p>

          <div className="relative my-12 flex items-center">
            <motion.div initial={{ x: -80, opacity: 0 }} animate={{ x: 12, opacity: 1 }} transition={{ type: 'spring', delay: 0.25 }}>
              <Avatar name={me.name} src={me.src} className="size-28 text-3xl ring-4 ring-white sm:size-32" />
            </motion.div>
            <motion.div
              className="z-10 grid size-16 place-items-center rounded-full bg-white text-brand-600 shadow-lg"
              initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ delay: 0.55, duration: 0.5 }}
            >
              <Handshake className="size-8" strokeWidth={2} />
            </motion.div>
            <motion.div initial={{ x: 80, opacity: 0 }} animate={{ x: -12, opacity: 1 }} transition={{ type: 'spring', delay: 0.25 }}>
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
