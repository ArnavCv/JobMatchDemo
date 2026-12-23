import { motion } from 'motion/react'
import { Mic, RotateCcw, Square, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'

import { useToast } from '../../context/ToastContext'
import { Button } from '../ui/Button'
import { VoicePlayer } from './VoicePlayer'

const MAX_SECONDS = 60

// What each browser can record: Chrome/Firefox -> webm/ogg, Safari (incl. iPhone) -> mp4
const FORMATS: [mime: string, ext: string][] = [
  ['audio/webm;codecs=opus', 'webm'],
  ['audio/mp4', 'm4a'],
  ['audio/ogg;codecs=opus', 'ogg'],
  ['audio/webm', 'webm'],
]

function pickFormat() {
  if (typeof MediaRecorder === 'undefined') return null
  return FORMATS.find(([mime]) => MediaRecorder.isTypeSupported(mime)) ?? null
}

type State = 'idle' | 'recording' | 'preview'

interface Props {
  existingUrl: string | null
  onSave: (file: Blob, filename: string) => Promise<void>
  onDelete: () => Promise<void>
}

/** Record (or upload) an optional voice intro, up to 60 seconds. */
export function VoiceRecorder({ existingUrl, onSave, onDelete }: Props) {
  const toast = useToast()
  const [state, setState] = useState<State>('idle')
  const [seconds, setSeconds] = useState(0)
  const [preview, setPreview] = useState<{ blob: Blob; url: string; ext: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const fileInput = useRef<HTMLInputElement>(null)

  const canRecord = !!navigator.mediaDevices?.getUserMedia && !!pickFormat()

  const cleanup = () => {
    window.clearInterval(timer.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }
  useEffect(() => cleanup, [])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])

  const stop = () => {
    window.clearInterval(timer.current)
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  const start = async () => {
    const format = pickFormat()
    if (!format) return
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      toast('Microphone access was blocked. Allow it in your browser settings to record.', 'error')
      return
    }
    const [mime, ext] = format
    const chunks: Blob[] = []
    const rec = new MediaRecorder(stream.current, { mimeType: mime })
    rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
    rec.onstop = () => {
      cleanup()
      const blob = new Blob(chunks, { type: mime.split(';')[0] })
      setPreview({ blob, url: URL.createObjectURL(blob), ext })
      setState('preview')
    }
    recorder.current = rec
    rec.start()
    setSeconds(0)
    setState('recording')
    const startedAt = Date.now()
    timer.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      setSeconds(elapsed)
      if (elapsed >= MAX_SECONDS) stop()
    }, 250)
  }

  const save = async (blob: Blob, filename: string) => {
    setBusy(true)
    try {
      await onSave(blob, filename)
      setPreview(null)
      setState('idle')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try { await onDelete() } finally { setBusy(false) }
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) save(file, file.name)
  }

  const hiddenInput = (
    <input ref={fileInput} type="file" accept="audio/webm,audio/ogg,audio/mp4,audio/x-m4a,audio/m4a,audio/mpeg,.m4a,.mp3,.webm,.ogg" className="hidden" onChange={onFile} />
  )

  if (state === 'recording') {
    const left = MAX_SECONDS - seconds
    return (
      <div className="flex flex-col items-center py-2">
        <div className="relative grid size-24 place-items-center">
          <motion.span className="absolute inset-0 rounded-full bg-brand-200" animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }} transition={{ duration: 1.6, repeat: Infinity }} />
          <button onClick={stop} className="relative grid size-20 place-items-center rounded-full bg-brand-gradient text-white shadow-brand" aria-label="Stop recording">
            <Square className="size-7" fill="currentColor" />
          </button>
        </div>
        <p className="mt-4 text-2xl font-bold tabular-nums">0:{String(seconds).padStart(2, '0')}</p>
        <p className="text-sm text-muted">{left <= 10 ? `${left}s left` : 'Recording… tap to stop'}</p>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full bg-brand-gradient transition-[width] duration-300" style={{ width: `${(seconds / MAX_SECONDS) * 100}%` }} />
        </div>
      </div>
    )
  }

  if (state === 'preview' && preview) {
    return (
      <div className="space-y-4">
        <VoicePlayer src={preview.url} label="New recording" />
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => { setPreview(null); setState('idle') }} disabled={busy}>
            <RotateCcw className="size-4" /> Redo
          </Button>
          <Button onClick={() => save(preview.blob, `voice-intro.${preview.ext}`)} loading={busy}>Save</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {existingUrl ? (
        <>
          <VoicePlayer src={existingUrl} />
          <div className="flex items-center gap-2">
            {canRecord && <Button variant="secondary" size="sm" onClick={start}><Mic className="size-4" /> Record again</Button>}
            <Button variant="ghost" size="sm" onClick={() => fileInput.current?.click()} disabled={busy} aria-label="Upload a file" title="Upload a file"><Upload className="size-4" /></Button>
            <Button variant="ghost" size="sm" onClick={remove} disabled={busy} className="ml-auto hover:text-brand-600" aria-label="Remove voice intro" title="Remove"><Trash2 className="size-4" /></Button>
          </div>
        </>
      ) : canRecord ? (
        <div className="flex items-center gap-4">
          <motion.button whileTap={{ scale: 0.92 }} onClick={start} className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-gradient text-white shadow-brand" aria-label="Start recording">
            <Mic className="size-7" />
          </motion.button>
          <div className="text-sm">
            <p className="font-semibold">Tap to record</p>
            <p className="text-muted">Up to 60 seconds. Or <button onClick={() => fileInput.current?.click()} className="font-semibold text-brand-600 underline">upload a file</button>.</p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-soft p-4 text-sm text-muted">
          <p>Recording needs a secure (https) connection in this browser. You can upload an audio file instead.</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => fileInput.current?.click()} loading={busy}><Upload className="size-4" /> Upload audio</Button>
        </div>
      )}
      {hiddenInput}
    </div>
  )
}
