import { UserRoundPen } from 'lucide-react'
import { Link } from 'react-router'

import { useAuth } from '../context/AuthContext'
import { EmptyState } from './ui/EmptyState'

const FIELD_LABELS: Record<string, string> = { headline: 'a headline', skills: 'your skills', experience: 'your experience' }

/** Shown instead of a swipe deck until the profile has what the API needs (business rule 4). */
export function ProfileGate() {
  const { profile, user } = useAuth()
  const missing = profile?.missing_fields ?? (user?.role === 'recruiter' ? ['headline'] : ['headline', 'skills', 'experience'])
  const list = missing.map((f) => FIELD_LABELS[f] ?? f)
  const text = list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0]

  return (
    <div className="grid h-full place-items-center">
      <EmptyState
        icon={UserRoundPen}
        title="Finish your profile first"
        action={<Link to="/profile" className="inline-flex h-11 items-center rounded-full bg-brand-gradient px-6 text-sm font-semibold text-white shadow-brand">Complete profile</Link>}
      >
        {user?.role === 'recruiter'
          ? `Candidates see who's hiring. Add ${text} before you start reviewing.`
          : `Recruiters see your profile when you like their job. Add ${text} to start swiping.`}
      </EmptyState>
    </div>
  )
}
