import { BriefcaseBusiness, ChevronUp, Clock, IndianRupee, MapPin, Monitor } from 'lucide-react'

import { mediaUrl } from '../../lib/api'
import { experienceRange, gradientFor, salaryRange, splitSkills, timeAgo } from '../../lib/format'
import type { Job, JobCard } from '../../lib/types'
import { ScoreBadge, SkillChips } from '../ui/Chip'
import { Cover, Facts, type FactItem } from './parts'

export function CompanyTile({ company, src, className }: { company: string | null; src?: string | null; className?: string }) {
  if (src) {
    return (
      <img
        src={mediaUrl(src)}
        alt={company ?? ''}
        draggable={false}
        className={`shrink-0 rounded-2xl bg-white object-cover shadow-md ${className ?? 'size-16'}`}
      />
    )
  }
  return (
    <div className={`grid shrink-0 place-items-center rounded-2xl bg-white font-extrabold shadow-md ${className ?? 'size-16 text-2xl'}`}>
      <span className={`bg-gradient-to-br bg-clip-text text-transparent ${gradientFor(company)}`}>
        {(company ?? '?').charAt(0).toUpperCase()}
      </span>
    </div>
  )
}

export function jobFacts(job: Job): FactItem[] {
  return [
    { icon: Monitor, label: job.work_mode },
    { icon: BriefcaseBusiness, label: job.employment_type },
    { icon: IndianRupee, label: salaryRange(job.salary_min, job.salary_max)?.replace('₹', '') },
    { icon: Clock, label: experienceRange(job.experience_min, job.experience_max) },
  ]
}

function FitBar({ score, have, total }: { score: number; have: number; total: number }) {
  return (
    <div className="mt-3 shrink-0 rounded-2xl bg-soft px-3.5 py-2.5">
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

/** The face of a job in the seeker's swipe deck. Tap it (or "Details") to open the full posting in place. */
export function JobCardView({ job, onExpand }: { job: JobCard; onExpand?: () => void }) {
  const skills = splitSkills(job.skills)
  return (
    <div className="flex h-full flex-col">
      <Cover src={job.cover_image_url} seed={job.company} className="h-[30%] min-h-24">
        <ScoreBadge score={job.match_score} className="absolute top-4 right-4" />
      </Cover>
      <div className="relative px-5">
        <CompanyTile company={job.company} src={job.logo_url} className="absolute -top-8 left-5 size-16 text-2xl ring-4 ring-surface" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-11 pb-4">
        <h2 className="line-clamp-2 shrink-0 text-[22px] leading-tight font-bold">{job.title}</h2>
        <p className="mt-1 flex shrink-0 items-center gap-1 text-sm text-muted">
          <span className="truncate font-semibold text-ink">{job.company ?? 'Company'}</span>
          {job.location && <><span>·</span><MapPin className="size-3.5 shrink-0" /><span className="truncate">{job.location}</span></>}
        </p>

        <Facts items={jobFacts(job)} className="mt-3 shrink-0" />

        <div className="mt-3 shrink-0">
          <SkillChips skills={skills} matched={job.matched_skills} limit={5} />
        </div>

        {skills.length > 0 && <FitBar score={job.match_score} have={job.matched_skills.length} total={skills.length} />}

        {/* Takes whatever height is left; the full posting opens in place */}
        <div className="mt-3 min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_60%,transparent)]">
          <p className="text-sm leading-relaxed text-muted">{job.description}</p>
        </div>

        <div className="mt-2 flex shrink-0 items-center gap-2 border-t border-line pt-3">
          <p className="min-w-0 flex-1 truncate text-xs text-muted">
            {[job.industry, job.company_size].filter(Boolean).join(' · ') || `Posted ${timeAgo(job.created_at)}`}
          </p>
          {onExpand && (
            <button onClick={onExpand} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand-50 px-3 text-xs font-semibold text-brand-600 hover:bg-brand-100">
              Details <ChevronUp className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
