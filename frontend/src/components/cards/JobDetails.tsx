import { CalendarDays, MapPin } from 'lucide-react'

import { splitSkills, timeAgo } from '../../lib/format'
import type { Job } from '../../lib/types'
import { Avatar } from '../ui/Avatar'
import { SkillChips } from '../ui/Chip'
import { CompanyTile } from './JobCardView'

/** Full job info, used in the details sheet and on the match page. */
export function JobDetails({ job, matchedSkills }: { job: Job; matchedSkills?: string[] }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <CompanyTile company={job.company} className="size-14 text-xl ring-1 ring-line" />
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold">{job.title}</h3>
          <p className="text-sm text-muted">{job.company ?? 'Company'}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        {job.location && <span className="flex items-center gap-1.5"><MapPin className="size-4" />{job.location}</span>}
        <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />Posted {timeAgo(job.created_at)}</span>
      </div>

      {job.skills && (
        <section>
          <h4 className="mb-2 text-xs font-bold tracking-wider text-subtle uppercase">Skills</h4>
          <SkillChips skills={splitSkills(job.skills)} matched={matchedSkills} />
        </section>
      )}

      <section>
        <h4 className="mb-2 text-xs font-bold tracking-wider text-subtle uppercase">About the role</h4>
        <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink/85">{job.description}</p>
      </section>

      <section className="flex items-center gap-3 rounded-2xl bg-soft p-3">
        <Avatar name={job.recruiter.name} className="size-10 text-sm" />
        <div>
          <p className="text-sm font-semibold">{job.recruiter.name}</p>
          <p className="text-xs text-muted">Hiring for this role</p>
        </div>
      </section>
    </div>
  )
}
