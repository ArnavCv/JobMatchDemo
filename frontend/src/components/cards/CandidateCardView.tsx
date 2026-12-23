import { FileText, MapPin } from 'lucide-react'

import { mediaUrl } from '../../lib/api'
import { gradientFor, initials, splitSkills, timeAgo } from '../../lib/format'
import type { CandidateCard } from '../../lib/types'
import { ScoreBadge, SkillChips } from '../ui/Chip'
import { VoicePlayer } from '../voice/VoicePlayer'

/** The face of a candidate in a recruiter's review deck: photo first, like a dating profile. */
export function CandidateCardView({ candidate }: { candidate: CandidateCard }) {
  const { user, profile } = candidate
  const photo = profile?.profile_picture_url

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] bg-surface shadow-card ring-1 ring-line/60">
      <div className="relative min-h-40 flex-[1.15] shrink-0 overflow-hidden">
        {photo ? (
          <img src={mediaUrl(photo)} alt={user.name} className="absolute inset-0 size-full object-cover" draggable={false} />
        ) : (
          <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${gradientFor(user.name)}`}>
            <span className="text-7xl font-black text-white/90 select-none">{initials(user.name)}</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <ScoreBadge score={candidate.match_score} className="absolute top-4 right-4" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <h2 className="text-[26px] leading-tight font-bold">{user.name}</h2>
          {profile?.headline && <p className="mt-0.5 line-clamp-2 text-sm font-medium text-white/90">{profile.headline}</p>}
          {profile?.location && <p className="mt-1 flex items-center gap-1 text-xs text-white/80"><MapPin className="size-3.5" />{profile.location}</p>}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pt-4 pb-5">
        <div className="shrink-0">
          <SkillChips skills={splitSkills(profile?.skills)} matched={candidate.matched_skills} limit={5} />
        </div>
        {profile?.voice_note_url && <VoicePlayer src={profile.voice_note_url} compact className="shrink-0" />}
        <div className="min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
          <p className="text-sm leading-relaxed text-muted">{profile?.experience}</p>
        </div>
        <div className="flex shrink-0 items-center justify-between border-t border-line pt-3 text-xs text-muted">
          <span>Liked your job {timeAgo(candidate.liked_at)}</span>
          {profile?.resume_url && <span className="flex items-center gap-1 font-semibold text-ink"><FileText className="size-3.5" />Resume</span>}
        </div>
      </div>
    </article>
  )
}
