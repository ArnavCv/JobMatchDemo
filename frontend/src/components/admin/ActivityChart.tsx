import clsx from 'clsx'
import { useState } from 'react'

import type { DayActivity } from '../../lib/types'
import { Segmented } from './AdminUI'

type Metric = 'swipes' | 'matches' | 'signups'

const METRICS: { value: Metric; label: string; unit: [string, string] }[] = [
  { value: 'swipes', label: 'Swipes', unit: ['swipe', 'swipes'] },
  { value: 'matches', label: 'Matches', unit: ['match', 'matches'] },
  { value: 'signups', label: 'Sign-ups', unit: ['sign-up', 'sign-ups'] },
]

const PLOT_HEIGHT = 168

/** Round the axis top up to a clean number so the gridlines land on whole values. */
function axisMax(max: number): number {
  if (max <= 2) return 2
  const p = 10 ** Math.floor(Math.log10(max))
  for (const k of [2, 4, 6, 8, 10]) if (k * p >= max) return k * p
  return 10 * p
}

const parseDay = (day: string) => new Date(`${day}T00:00:00`)
const longDay = (day: string) => parseDay(day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const shortDay = (day: string) => parseDay(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** Daily activity for the last two weeks: one metric at a time, so every bar shares one scale. */
export function ActivityChart({ data }: { data: DayActivity[] }) {
  const [metric, setMetric] = useState<Metric>('swipes')
  const [hover, setHover] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)

  const meta = METRICS.find((m) => m.value === metric)!
  const values = data.map((d) => d[metric])
  const max = axisMax(Math.max(...values, 0))
  const peak = values.indexOf(Math.max(...values))
  const total = values.reduce((a, b) => a + b, 0)
  const unit = (n: number) => (n === 1 ? meta.unit[0] : meta.unit[1])

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">Activity</h2>
          <p className="text-xs text-muted">{total} {unit(total)} in the last {data.length} days</p>
        </div>
        <div className="flex items-center gap-2">
          <Segmented value={metric} options={METRICS} onChange={(m) => { setMetric(m); setHover(null) }} />
          <button
            onClick={() => setAsTable((v) => !v)}
            className="h-8 rounded-full px-3 text-xs font-semibold text-muted ring-1 ring-line hover:bg-soft hover:text-ink"
          >
            {asTable ? 'Chart' : 'Table'}
          </button>
        </div>
      </div>

      {asTable ? (
        <div className="max-h-64 overflow-auto rounded-2xl ring-1 ring-line">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="sticky top-0 bg-soft text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-semibold">Day</th>
                {METRICS.map((m) => <th key={m.value} className="px-3 py-2 text-right font-semibold">{m.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="px-3 py-2">{longDay(d.day)}</td>
                  <td className="px-3 py-2 text-right">{d.swipes}</td>
                  <td className="px-3 py-2 text-right">{d.matches}</td>
                  <td className="px-3 py-2 text-right">{d.signups}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-2">
          {/* Y axis */}
          <div className="relative w-6 shrink-0 text-right text-[10px] text-subtle tabular-nums" style={{ height: PLOT_HEIGHT }}>
            {[max, max / 2, 0].map((t, i) => (
              <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 50}%` }}>{t}</span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div className="relative" style={{ height: PLOT_HEIGHT }} onMouseLeave={() => setHover(null)}>
              {/* Gridlines */}
              {[0, 50, 100].map((top) => (
                <div key={top} className="absolute inset-x-0 h-px bg-line" style={{ top: `${top}%` }} />
              ))}

              <div className="absolute inset-0 flex">
                {data.map((d, i) => {
                  const v = d[metric]
                  const h = (v / max) * PLOT_HEIGHT
                  const active = hover === i
                  return (
                    <button
                      key={d.day}
                      type="button"
                      aria-label={`${longDay(d.day)}: ${v} ${unit(v)}`}
                      onMouseEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      onClick={() => setHover(i)}
                      className="relative flex h-full flex-1 cursor-default items-end justify-center px-px outline-none"
                    >
                      {active && <span className="absolute inset-y-0 inset-x-0.5 rounded-lg bg-brand-50/70" />}
                      <span
                        className={clsx('relative w-full max-w-6 rounded-t-[4px] transition-colors', active ? 'bg-brand-600' : 'bg-brand-500')}
                        style={{ height: v > 0 ? Math.max(h, 3) : 0 }}
                      />
                      {i === peak && v > 0 && hover === null && (
                        <span className="absolute text-[11px] font-bold text-ink tabular-nums" style={{ bottom: h + 4 }}>{v}</span>
                      )}
                    </button>
                  )
                })}
              </div>

              {hover !== null && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-float"
                  style={{
                    left: `${Math.min(Math.max(((hover + 0.5) / data.length) * 100, 14), 86)}%`,
                    bottom: (values[hover] / max) * PLOT_HEIGHT + 10,
                  }}
                >
                  <p className="font-semibold">{longDay(data[hover].day)}</p>
                  <p className="text-white/80">{values[hover]} {unit(values[hover])}</p>
                </div>
              )}
            </div>

            {/* X axis: first, middle and last day keep it readable on a phone */}
            <div className="relative mt-2 h-4 text-[10px] text-subtle">
              {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((i, n) => (
                <span
                  key={i}
                  className={clsx('absolute', n === 0 ? 'left-0' : n === 2 ? 'right-0' : '-translate-x-1/2')}
                  style={n === 1 ? { left: `${((i + 0.5) / data.length) * 100}%` } : undefined}
                >
                  {shortDay(data[i].day)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
