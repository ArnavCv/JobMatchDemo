import { Award, BriefcaseBusiness, ExternalLink, FileText, GraduationCap, Languages, Link2, MapPin } from 'lucide-react'

import { mediaUrl } from '../../lib/api'
import { hostOf, lines, parseEntries, splitSkills } from '../../lib/format'
import type { Profile } from '../../lib/types'
import { Avatar } from '../ui/Avatar'
import { SkillChips } from '../ui/Chip'
import { VoicePlayer } from '../voice/VoicePlayer'
import { candidateFacts } from './CandidateCardView'
import { Cover, Facts, Section, Timeline } from './parts'

/** Full candidate profile, LinkedIn style: expanded swipe card, match page and your own profile preview. */
export function CandidateDetails({ name, profile, matchedSkills, email, withCover }: {
  name: string
  profile: Profile | null
  matchedSkills?: string[]
  email?: string
  withCover?: boolean
}) {
  const work = parseEntries(profile?.work_history)
  const education = parseEntries(profile?.education)
  const certifications = lines(profile?.certifications)
  const links = [profile?.portfolio_url, profile?.linkedin_url].filter(Boolean) as string[]

  return (
    <div>
      {withCover && (
        <>
          <Cover src={profile?.cover_image_url} seed={name} className="h-28" />
          <div className="relative px-5">
            <Avatar name={name} src={profile?.profile_picture_url} className="absolute -top-12 left-5 size-24 text-2xl ring-4 ring-surface" />
          </div>
        </>
      )}

      <div className={withCover ? 'space-y-6 px-5 pt-14 pb-6' : 'space-y-6'}>
        <div className={withCover ? '' : 'flex items-center gap-4'}>
          {!withCover && <Avatar name={name} src={profile?.profile_picture_url} className="size-16 text-xl" />}
          <div className="min-w-0">
            <h3 className="text-xl leading-tight font-bold">{name}</h3>
            {profile?.headline && <p className="mt-0.5 text-sm text-ink/80">{profile.headline}</p>}
            {profile?.location && <p className="mt-0.5 flex items-center gap-1 text-xs text-muted"><MapPin className="size-3.5" />{profile.location}</p>}
            {email && <p className="mt-1 text-sm font-semibold text-brand-600">{email}</p>}
          </div>
        </div>

        <Facts items={candidateFacts(profile)} />

        {profile?.voice_note_url && <VoicePlayer src={profile.voice_note_url} label={`${name.split(' ')[0]}'s voice intro`} />}

        {profile?.experience && (
          <Section title="About">
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink/85">{profile.experience}</p>
          </Section>
        )}

        {work.length > 0 && <Section title="Experience"><Timeline entries={work} icon={BriefcaseBusiness} /></Section>}

        {profile?.skills && (
          <Section title="Skills">
            <SkillChips skills={splitSkills(profile.skills)} matched={matchedSkills} />
          </Section>
        )}

        {education.length > 0 && <Section title="Education"><Timeline entries={education} icon={GraduationCap} /></Section>}

        {certifications.length > 0 && (
          <Section title="Licenses & certifications">
            <div className="space-y-2">
              {certifications.map((c) => (
                <p key={c} className="flex items-start gap-2.5 text-[15px] text-ink/85"><Award className="mt-0.5 size-4 shrink-0 text-gold" />{c}</p>
              ))}
            </div>
          </Section>
        )}

        {profile?.languages && (
          <Section title="Languages">
            <p className="flex items-center gap-2 text-[15px] text-ink/85"><Languages className="size-4 text-muted" />{profile.languages}</p>
          </Section>
        )}

        {links.length > 0 && (
          <Section title="Links">
            <div className="flex flex-wrap gap-2">
              {links.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-soft px-3.5 text-sm font-semibold text-brand-600 hover:bg-brand-50">
                  <Link2 className="size-4" />{hostOf(url)}<ExternalLink className="size-3.5 opacity-60" />
                </a>
              ))}
            </div>
          </Section>
        )}

        {profile?.resume_url && (
          <a href={mediaUrl(profile.resume_url)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-soft p-3 hover:bg-line">
            <div className="grid size-10 place-items-center rounded-xl bg-surface text-brand-500"><FileText className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Resume</p>
              <p className="text-xs text-muted">PDF · opens in a new tab</p>
            </div>
            <ExternalLink className="size-4 text-muted" />
          </a>
        )}
      </div>
    </div>
  )
}
