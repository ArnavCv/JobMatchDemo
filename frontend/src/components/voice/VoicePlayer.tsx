import clsx from 'clsx'
import { Pause, Play } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'

import { mediaUrl } from '../../lib/api'

const BAR_COUNT = 32

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.round(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Compact audio pill with a waveform-style progress bar. */
export function VoicePlayer({ src, label = 'Voice intro', compact, className }: {
  src: string
  label?: string
  compact?: boolean
  className?: string
}) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)

  // Deterministic "waveform" from the URL so it doesn't jump between renders
  const bars = useMemo(() => {
    let seed = 0
    for (const ch of src) seed = (seed * 33 + ch.charCodeAt(0)) >>> 0
    return Array.from({ length: BAR_COUNT }, (_, i) => {
      seed = (seed * 1103515245 + 12345) >>> 0
      const wave = Math.sin((i / BAR_COUNT) * Math.PI) * 0.55 + 0.3
      return Math.min(1, wave + ((seed % 100) / 100) * 0.35)
    })
  }, [src])

  useEffect(() => {
    const el = audio.current
    if (!el) return
    const onTime = () => setCurrent(el.currentTime)
    const onMeta = () => setDuration(el.duration)
    const onEnd = () => { setPlaying(false); setCurrent(0) }
    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('durationchange', onMeta)
    el.addEventListener('ended', onEnd)
    return () => {
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('durationchange', onMeta)
      el.removeEventListener('ended', onEnd)
    }
  }, [])

  const toggle = (e: MouseEvent) => {
    e.stopPropagation()
    const el = audio.current
    if (!el) return
    if (playing) { el.pause(); setPlaying(false) }
    else el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }

  const hasDuration = Number.isFinite(duration) && duration > 0
  const progress = hasDuration ? current / duration : 0

  return (
    <div
      className={clsx('flex items-center gap-3 rounded-full bg-brand-50 py-1.5 pr-4 pl-1.5', className)}
      onPointerDownCapture={(e) => e.stopPropagation()} // don't start a card drag
    >
      <audio ref={audio} src={src.startsWith('blob:') ? src : mediaUrl(src)} preload="metadata" />
      <button
        type="button" onClick={toggle}
        className={clsx('grid shrink-0 place-items-center rounded-full bg-brand-gradient text-white shadow-brand', compact ? 'size-9' : 'size-11')}
        aria-label={playing ? 'Pause' : `Play ${label.toLowerCase()}`}
      >
        {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="ml-0.5 size-4" fill="currentColor" />}
      </button>
      <div className="min-w-0 flex-1">
        {!compact && <p className="mb-1 text-xs font-semibold text-brand-700">{label}</p>}
        <div className="flex h-6 items-center gap-[2px]" aria-hidden>
          {bars.map((h, i) => (
            <span
              key={i}
              className={clsx('w-full rounded-full transition-colors', i / BAR_COUNT < progress ? 'bg-brand-500' : playing ? 'bg-brand-300' : 'bg-brand-200')}
              style={{ height: `${Math.round(h * 100)}%` }}
            />
          ))}
        </div>
      </div>
      <span className="shrink-0 text-xs font-semibold text-brand-700 tabular-nums">
        {formatTime(playing || current > 0 ? current : duration)}
      </span>
    </div>
  )
}
