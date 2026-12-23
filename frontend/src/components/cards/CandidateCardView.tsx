import { CalendarClock, ChevronUp, FileText, MapPin, Monitor, TrendingUp } from 'lucide-react'

import { mediaUrl } from '../../lib/api'
import { gradientFor, initials, splitSkills, timeAgo, yearsLabel } from '../../lib/format'
import type { CandidateCard, Profile } from '../../lib/types'
import { ScoreBadge, SkillChips } from '../ui/Chip'
import { VoicePlayer } from '../voice/VoicePlayer'
import { Facts, type FactItem } from './parts'

export function candidateFacts(profile: Profile | null): FactItem[] {
  return [
    { icon: TrendingUp, label: yearsLabel(profile?.years_experience) },
    { icon: Monitor, label: profile?.work_mode },
    { icon: CalendarClock, label: profile?.availability },
  ]
}

/** The face of a candidate in a recruiter's review deck. Tap it (or "Details") for the full profile. */
export function CandidateCardView({ candidate, onExpand }: { candidate: CandidateCard; onExpand?: () => void }) {
  const { user, profile } = candidate
  const photo = profile?.profile_picture_url

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-40 flex-[1.1] shrink-0 overflow-hidden">
        {photo ? (
          <img src={mediaUrl(photo)} alt={user.name} className="absolute inset-0 size-full object-cover" draggable={false} />
        ) : (
          <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${gradientFor(user.name)}`}>
            <span className="text-7xl font-black text-white/90 select-none">{initials(user.name)}</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        <ScoreBadge score={candidate.match_score} className="absolute top-4 right-4" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <h2 className="text-[26px] leading-tight font-bold">{user.name}</h2>
          {profile?.headline && <p className="mt-0.5 line-clamp-2 text-sm font-medium text-white/90">{profile.headline}</p>}
          {profile?.location && <p className="mt-1 flex items-center gap-1 text-xs text-white/80"><MapPin className="size-3.5" />{profile.location}</p>}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pt-4 pb-4">
        <Facts items={candidateFacts(profile)} className="shrink-0" />
        <div className="shrink-0">
          <SkillChips skills={splitSkills(profile?.skills)} matched={candidate.matched_skills} limit={4} />
        </div>
        {profile?.voice_note_url && <VoicePlayer src={profile.voice_note_url} compact className="shrink-0" />}
        <div className="min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
          <p className="text-sm leading-relaxed text-muted">{profile?.experience}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-t border-line pt-3 text-xs text-muted">
          <span className="min-w-0 flex-1 truncate">Liked your job {timeAgo(candidate.liked_at)}</span>
          {profile?.resume_url && <span className="flex shrink-0 items-center gap-1 font-semibold text-ink"><FileText className="size-3.5" />Resume</span>}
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
