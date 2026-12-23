import clsx from 'clsx'
import { Check } from 'lucide-react'

import { prettySkill } from '../../lib/format'

export function SkillChips({ skills, matched = [], limit }: { skills: string[]; matched?: string[]; limit?: number }) {
  const matchedSet = new Set(matched.map((s) => s.toLowerCase()))
  // Matched skills first, so the overlap is visible at a glance
  const sorted = [...skills].sort((a, b) => Number(matchedSet.has(b.toLowerCase())) - Number(matchedSet.has(a.toLowerCase())))
  const shown = limit ? sorted.slice(0, limit) : sorted
  const hidden = sorted.length - shown.length

  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((skill) => {
        const isMatch = matchedSet.has(skill.toLowerCase())
        return (
          <span
            key={skill}
            className={clsx(
              'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold',
              isMatch ? 'bg-brand-50 text-brand-600 ring-1 ring-brand-200' : 'bg-soft text-muted',
            )}
          >
            {isMatch && <Check className="size-3" strokeWidth={3} />}
            {prettySkill(skill)}
          </span>
        )
      })}
      {hidden > 0 && <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-subtle">+{hidden}</span>}
    </div>
  )
}

export function ScoreBadge({ score, className }: { score: number; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink shadow-sm', className)}>
      <span className={clsx('size-2 rounded-full', score >= 70 ? 'bg-like' : score >= 40 ? 'bg-gold' : 'bg-subtle')} />
      {score}% fit
    </span>
  )
}
