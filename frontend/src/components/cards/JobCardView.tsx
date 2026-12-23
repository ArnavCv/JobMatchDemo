import { MapPin } from 'lucide-react'

import { gradientFor, splitSkills, timeAgo } from '../../lib/format'
import type { JobCard } from '../../lib/types'
import { Avatar } from '../ui/Avatar'
import { ScoreBadge, SkillChips } from '../ui/Chip'

export function CompanyTile({ company, className }: { company: string | null; className?: string }) {
  return (
    <div className={`grid shrink-0 place-items-center rounded-2xl bg-white font-extrabold shadow-md ${className ?? 'size-16 text-2xl'}`}>
      <span className={`bg-gradient-to-br bg-clip-text text-transparent ${gradientFor(company)}`}>
        {(company ?? '?').charAt(0).toUpperCase()}
      </span>
    </div>
  )
}

function FitBar({ score, have, total }: { score: number; have: number; total: number }) {
  return (
    <div className="mt-4 shrink-0 rounded-2xl bg-soft px-3.5 py-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-ink">Your skill fit</span>
        <span className="text-muted">You have {have} of {total}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${Math.max(score, 4)}%` }} />
      </div>
    </div>
  )
}

/** The face of a job in the seeker's swipe deck. */
export function JobCardView({ job }: { job: JobCard }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] bg-surface shadow-card ring-1 ring-line/60">
      <div className={`relative h-[34%] min-h-28 shrink-0 bg-gradient-to-br ${gradientFor(job.company)}`}>
        <div className="pointer-events-none absolute -top-10 -left-10 size-40 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -right-8 -bottom-16 size-48 rounded-full bg-white/10" />
        <ScoreBadge score={job.match_score} className="absolute top-4 right-4" />
        <CompanyTile company={job.company} className="absolute -bottom-8 left-5 size-16 text-2xl" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-11 pb-5">
        <h2 className="line-clamp-2 shrink-0 text-[22px] leading-tight font-bold">{job.title}</h2>
        <p className="mt-1 flex shrink-0 items-center gap-1 text-sm text-muted">
          <span className="font-semibold text-ink">{job.company ?? 'Company'}</span>
          {job.location && <><span>·</span><MapPin className="size-3.5" />{job.location}</>}
        </p>

        <div className="mt-4 shrink-0">
          <SkillChips skills={splitSkills(job.skills)} matched={job.matched_skills} limit={6} />
        </div>

        {splitSkills(job.skills).length > 0 && <FitBar score={job.match_score} have={job.matched_skills.length} total={splitSkills(job.skills).length} />}

        {/* Takes whatever height is left; the full text is in the details sheet */}
        <div className="mt-4 min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
          <p className="text-sm leading-relaxed text-muted">{job.description}</p>
        </div>

        <div className="mt-3 flex shrink-0 items-center gap-2.5 border-t border-line pt-4">
          <Avatar name={job.recruiter.name} className="size-8 text-[11px]" />
          <p className="min-w-0 flex-1 truncate text-xs text-muted">
            <span className="font-semibold text-ink">{job.recruiter.name}</span> is hiring
          </p>
          <span className="text-xs text-subtle">{timeAgo(job.created_at)}</span>
        </div>
      </div>
    </article>
  )
}
