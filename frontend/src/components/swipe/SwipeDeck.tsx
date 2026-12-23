import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useCallback, useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from 'react'

export interface SwipeDeckHandle {
  swipe: (like: boolean) => void
}

const SWIPE_DISTANCE = 110
const SWIPE_VELOCITY = 650

interface CardProps {
  depth: number
  onSwiped: (like: boolean) => void
  children: ReactNode
  ref?: Ref<SwipeDeckHandle>
}

function SwipeCard({ depth, onSwiped, children, ref }: CardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-320, 0, 320], [-14, 0, 14])
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1])
  const nopeOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0])
  const leaving = useRef(false)
  const isTop = depth === 0

  const flyOut = useCallback(async (like: boolean) => {
    if (leaving.current) return
    leaving.current = true
    const distance = Math.max(window.innerWidth, 600) + 200
    await animate(x, like ? distance : -distance, { duration: 0.3, ease: [0.4, 0, 1, 1] })
    onSwiped(like)
  }, [x, onSwiped])

  useImperativeHandle(ref, () => ({ swipe: flyOut }), [flyOut])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info
    if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) flyOut(true)
    else if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) flyOut(false)
    else animate(x, 0, { type: 'spring', stiffness: 420, damping: 32 })
  }

  return (
    <motion.div
      className="absolute inset-0 touch-pan-y select-none"
      style={{ x, rotate, zIndex: 10 - depth }}
      drag={isTop ? 'x' : false}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.9, y: 30, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.045, y: depth * 16, opacity: depth > 2 ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      whileDrag={{ cursor: 'grabbing' }}
    >
      {children}
      {isTop && (
        <>
          <motion.div style={{ opacity: likeOpacity }} className="pointer-events-none absolute top-8 left-6 z-20 -rotate-12 rounded-xl border-4 border-like px-3 py-1 text-3xl font-black tracking-wider text-like">
            LIKE
          </motion.div>
          <motion.div style={{ opacity: nopeOpacity }} className="pointer-events-none absolute top-8 right-6 z-20 rotate-12 rounded-xl border-4 border-nope px-3 py-1 text-3xl font-black tracking-wider text-nope">
            PASS
          </motion.div>
        </>
      )}
    </motion.div>
  )
}

interface DeckProps<T> {
  items: T[]
  getKey: (item: T) => string | number
  renderCard: (item: T) => ReactNode
  onSwipe: (item: T, like: boolean) => void
  /** Arrow keys swipe the top card (desktop) */
  keyboard?: boolean
  ref?: Ref<SwipeDeckHandle>
}

/** A stack of cards; only the top one is draggable. Swipe right = like, left = pass. */
export function SwipeDeck<T>({ items, getKey, renderCard, onSwipe, keyboard = true, ref }: DeckProps<T>) {
  const topRef = useRef<SwipeDeckHandle>(null)
  const visible = items.slice(0, 3)

  useImperativeHandle(ref, () => ({ swipe: (like) => topRef.current?.swipe(like) }), [])

  useEffect(() => {
    if (!keyboard) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, [role="dialog"]')) return
      if (e.key === 'ArrowRight') topRef.current?.swipe(true)
      if (e.key === 'ArrowLeft') topRef.current?.swipe(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [keyboard])

  return (
    <div className="relative h-full w-full">
      {visible.map((item, depth) => (
        <SwipeCard
          key={getKey(item)}
          depth={depth}
          ref={depth === 0 ? topRef : undefined}
          onSwiped={(like) => onSwipe(item, like)}
        >
          {renderCard(item)}
        </SwipeCard>
      )).reverse()}
    </div>
  )
}
