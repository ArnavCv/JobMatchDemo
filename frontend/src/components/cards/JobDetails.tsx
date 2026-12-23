import { Building2, CalendarDays, ExternalLink, GraduationCap, MapPin, UsersRound } from 'lucide-react'

import { hostOf, lines, salaryRange, splitSkills, timeAgo } from '../../lib/format'
import type { Job } from '../../lib/types'
import { SkillChips } from '../ui/Chip'
import { CompanyTile, jobFacts } from './JobCardView'
import { Bullets, Cover, Facts, Section } from './parts'

/** The full posting: expanded swipe card and the match page. Only the company is shown, never the recruiter. */
export function JobDetails({ job, matchedSkills, withCover }: { job: Job; matchedSkills?: string[]; withCover?: boolean }) {
  const responsibilities = lines(job.responsibilities)
  const benefits = lines(job.benefits)
  const facts = [
    ...jobFacts(job),
    { icon: GraduationCap, label: job.seniority },
    { icon: UsersRound, label: job.openings ? `${job.openings} ${job.openings === 1 ? 'opening' : 'openings'}` : null },
  ]

  return (
    <div>
      {withCover && (
        <>
          <Cover src={job.cover_image_url} seed={job.company} className="h-28" />
          <div className="relative px-5">
            <CompanyTile company={job.company} src={job.logo_url} className="absolute -top-8 left-5 size-16 text-2xl ring-4 ring-surface" />
          </div>
        </>
      )}

      <div className={withCover ? 'space-y-6 px-5 pt-11 pb-6' : 'space-y-6'}>
        <div className={withCover ? '' : 'flex items-center gap-4'}>
          {!withCover && <CompanyTile company={job.company} src={job.logo_url} className="size-14 text-xl ring-1 ring-line" />}
          <div className="min-w-0">
            <h3 className="text-xl leading-tight font-bold">{job.title}</h3>
            <p className="mt-0.5 text-sm text-muted">
              <span className="font-semibold text-ink">{job.company ?? 'Company'}</span>
              {job.location && <> · <MapPin className="mb-0.5 inline size-3.5" /> {job.location}</>}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-subtle"><CalendarDays className="size-3.5" />Posted {timeAgo(job.created_at)}</p>
          </div>
        </div>

        <Facts items={facts} />

        {salaryRange(job.salary_min, job.salary_max) && (
          <div className="rounded-2xl bg-like-soft px-4 py-3">
            <p className="text-xs font-semibold text-like">Pay</p>
            <p className="text-lg font-bold">{salaryRange(job.salary_min, job.salary_max)}</p>
          </div>
        )}

        {job.skills && (
          <Section title="Skills">
            <SkillChips skills={splitSkills(job.skills)} matched={matchedSkills} />
            {matchedSkills && matchedSkills.length > 0 && (
              <p className="mt-2 text-xs text-muted">You have {matchedSkills.length} of the {splitSkills(job.skills).length} skills they're after.</p>
            )}
          </Section>
        )}

        <Section title="About the role">
          <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink/85">{job.description}</p>
        </Section>

        {responsibilities.length > 0 && (
          <Section title="What you'll do"><Bullets items={responsibilities} /></Section>
        )}

        {benefits.length > 0 && (
          <Section title="Benefits"><Bullets items={benefits} check /></Section>
        )}

        <Section title="About the company">
          <div className="rounded-2xl bg-soft p-4">
            <div className="flex items-center gap-3">
              <CompanyTile company={job.company} src={job.logo_url} className="size-11 text-base shadow-none ring-1 ring-line" />
              <div className="min-w-0">
                <p className="font-semibold">{job.company ?? 'Company'}</p>
                <p className="flex items-center gap-1 truncate text-xs text-muted">
                  <Building2 className="size-3.5 shrink-0" />{[job.industry, job.company_size].filter(Boolean).join(' · ') || 'Company details not added yet'}
                </p>
              </div>
            </div>
            {job.company_about && <p className="mt-3 text-sm leading-relaxed text-ink/80">{job.company_about}</p>}
            {job.company_website && (
              <a href={job.company_website} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
                {hostOf(job.company_website)} <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </Section>
      </div>
    </div>
  )
}
