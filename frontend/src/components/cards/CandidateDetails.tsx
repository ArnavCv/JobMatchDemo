import { FileText, MapPin } from 'lucide-react'

import { mediaUrl } from '../../lib/api'
import { splitSkills } from '../../lib/format'
import type { Profile } from '../../lib/types'
import { Avatar } from '../ui/Avatar'
import { SkillChips } from '../ui/Chip'
import { VoicePlayer } from '../voice/VoicePlayer'

/** Full candidate profile, for the details sheet and the match page. */
export function CandidateDetails({ name, profile, matchedSkills, email }: {
  name: string
  profile: Profile | null
  matchedSkills?: string[]
  email?: string
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Avatar name={name} src={profile?.profile_picture_url} className="size-16 text-xl" />
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold">{name}</h3>
          {profile?.headline && <p className="text-sm text-muted">{profile.headline}</p>}
          {profile?.location && <p className="mt-0.5 flex items-center gap-1 text-xs text-muted"><MapPin className="size-3.5" />{profile.location}</p>}
          {email && <p className="mt-0.5 text-xs font-semibold text-brand-600">{email}</p>}
        </div>
      </div>

      {profile?.voice_note_url && <VoicePlayer src={profile.voice_note_url} label={`${name.split(' ')[0]}'s voice intro`} />}

      {profile?.skills && (
        <section>
          <h4 className="mb-2 text-xs font-bold tracking-wider text-subtle uppercase">Skills</h4>
          <SkillChips skills={splitSkills(profile.skills)} matched={matchedSkills} />
        </section>
      )}

      {profile?.experience && (
        <section>
          <h4 className="mb-2 text-xs font-bold tracking-wider text-subtle uppercase">Experience</h4>
          <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink/85">{profile.experience}</p>
        </section>
      )}

      {profile?.resume_url && (
        <a href={mediaUrl(profile.resume_url)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-soft p-3 hover:bg-line">
          <div className="grid size-10 place-items-center rounded-xl bg-surface text-brand-500"><FileText className="size-5" /></div>
          <span className="text-sm font-semibold">View resume (PDF)</span>
        </a>
      )}
    </div>
  )
}
