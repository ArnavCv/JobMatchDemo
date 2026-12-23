import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'

export interface SwipeDeckHandle {
  swipe: (like: boolean) => void
  toggleDetails: () => void
}

export interface CardView {
  /** Open the full details in place */
  expand: () => void
}

const SWIPE_DISTANCE = 110
const SWIPE_VELOCITY = 650
const COLLAPSE_MS = 260

/** Taps on these never expand the card: they do their own thing (play voice intro, open a link...) */
const INTERACTIVE = 'button, a, input, textarea, audio, [role="slider"]'

interface CardProps {
  depth: number
  expanded: boolean
  onExpand: () => void
  onSwiped: (like: boolean) => void
  children: ReactNode
  ref?: Ref<{ flyOut: (like: boolean) => Promise<void> }>
}

function SwipeCard({ depth, expanded, onExpand, onSwiped, children, ref }: CardProps) {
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

  useImperativeHandle(ref, () => ({ flyOut }), [flyOut])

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
      // Only a collapsed card can be swiped
      drag={isTop && !expanded ? 'x' : false}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      onTap={(e) => {
        if (!isTop || expanded) return
        if ((e.target as HTMLElement).closest(INTERACTIVE)) return
        onExpand()
      }}
      initial={{ scale: 0.9, y: 30, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.045, y: depth * 16, opacity: depth > 2 ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      whileDrag={{ cursor: 'grabbing' }}
    >
      {children}
      {isTop && !expanded && (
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

/** Card shell: the face when collapsed, the full details (scrollable) when expanded. */
function CardShell({ expanded, onCollapse, face, details }: {
  expanded: boolean
  onCollapse: () => void
  face: ReactNode
  details: ReactNode
}) {
  return (
    <article className="relative h-full overflow-hidden rounded-[28px] bg-surface shadow-card ring-1 ring-line/60">
      <AnimatePresence initial={false} mode="wait">
        {expanded ? (
          <motion.div
            key="details"
            className="h-full overflow-y-auto overscroll-contain"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
          >
            {details}
            <div className="sticky bottom-0 flex justify-center bg-gradient-to-t from-surface via-surface/95 to-transparent pt-6 pb-4">
              <button onClick={onCollapse} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-float">
                <ChevronDown className="size-4" /> Show less
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="face" className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {face}
          </motion.div>
        )}
      </AnimatePresence>
      {expanded && (
        <button
          onClick={onCollapse}
          aria-label="Collapse details"
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/60"
        >
          <ChevronDown className="size-5" />
        </button>
      )}
    </article>
  )
}

interface DeckProps<T> {
  items: T[]
  getKey: (item: T) => string | number
  renderFace: (item: T, view: CardView) => ReactNode
  renderDetails: (item: T) => ReactNode
  onSwipe: (item: T, like: boolean) => void
  onExpandedChange?: (expanded: boolean) => void
  /** Arrow keys: left/right swipe, up opens details, down/Escape closes them (desktop) */
  keyboard?: boolean
  ref?: Ref<SwipeDeckHandle>
}

/** A stack of cards; only the top one is draggable. Swipe right = like, left = pass. Tap a card to read everything. */
export function SwipeDeck<T>({ items, getKey, renderFace, renderDetails, onSwipe, onExpandedChange, keyboard = true, ref }: DeckProps<T>) {
  const topRef = useRef<{ flyOut: (like: boolean) => Promise<void> }>(null)
  const [expandedKey, setExpandedKey] = useState<string | number | null>(null)
  const visible = items.slice(0, 3)
  const topKey = visible[0] !== undefined ? getKey(visible[0]) : null
  const expanded = expandedKey !== null && expandedKey === topKey

  useEffect(() => { onExpandedChange?.(expanded) }, [expanded, onExpandedChange])

  const setOpen = useCallback((open: boolean) => setExpandedKey(open ? topKey : null), [topKey])

  const swipe = useCallback((like: boolean) => {
    if (!expanded) { topRef.current?.flyOut(like); return }
    // Collapse first, then let it fly
    setExpandedKey(null)
    setTimeout(() => topRef.current?.flyOut(like), COLLAPSE_MS)
  }, [expanded])

  useImperativeHandle(ref, () => ({ swipe, toggleDetails: () => setOpen(!expanded) }), [swipe, setOpen, expanded])

  useEffect(() => {
    if (!keyboard) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, [role="dialog"]')) return
      if (e.key === 'ArrowRight') swipe(true)
      else if (e.key === 'ArrowLeft') swipe(false)
      else if (e.key === 'ArrowUp' && !expanded) { e.preventDefault(); setOpen(true) }
      else if ((e.key === 'ArrowDown' || e.key === 'Escape') && expanded) { e.preventDefault(); setOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [keyboard, swipe, expanded, setOpen])

  return (
    <div className="relative h-full w-full">
      {visible.map((item, depth) => {
        const key = getKey(item)
        const isOpen = depth === 0 && expanded
        return (
          <SwipeCard
            key={key}
            depth={depth}
            expanded={isOpen}
            onExpand={() => setOpen(true)}
            ref={depth === 0 ? topRef : undefined}
            onSwiped={(like) => onSwipe(item, like)}
          >
            <CardShell
              expanded={isOpen}
              onCollapse={() => setOpen(false)}
              face={renderFace(item, { expand: () => depth === 0 && setOpen(true) })}
              details={isOpen ? renderDetails(item) : null}
            />
          </SwipeCard>
        )
      }).reverse()}
    </div>
  )
}
