import { ChevronRight, Handshake } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { CompanyTile } from '../components/cards/JobCardView'
import { Avatar } from '../components/ui/Avatar'
import { EmptyState } from '../components/ui/EmptyState'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { firstName, timeAgo } from '../lib/format'
import type { Match } from '../lib/types'

export default function Matches() {
  const { user, refreshNewMatches } = useAuth()
  const toast = useToast()
  const [matches, setMatches] = useState<Match[] | null>(null)
  const isSeeker = user?.role === 'job_seeker'

  // Opening this list marks matches as seen on the server, so fetch exactly once per visit
  // (React dev mode runs effects twice; a second fetch would come back with nothing "new")
  const fetched = useRef(false)
  useEffect(() => {
    if (fetched.current) return
    fetched.current = true
    api.matches()
      .then((list) => { setMatches(list); refreshNewMatches() })
      .catch((e) => toast(e.message, 'error'))
  }, [refreshNewMatches, toast])

  if (!matches) return <PageLoader />

  const fresh = matches.filter((m) => m.is_new)

  const face = (m: Match, size: string) => isSeeker
    ? <CompanyTile company={m.job.company} src={m.job.logo_url} className={`${size} ring-1 ring-line`} />
    : <Avatar name={m.candidate.name} src={m.candidate_profile?.profile_picture_url} className={size} />

  const title = (m: Match) => isSeeker ? m.job.title : m.candidate.name
  const subtitle = (m: Match) => isSeeker
    ? [m.job.company ?? 'Company', m.job.location].filter(Boolean).join(' · ')
    : `${m.job.title}${m.candidate_profile?.headline ? ` · ${m.candidate_profile.headline}` : ''}`

  return (
    <div className="mx-auto max-w-3xl px-4 pt-2 pb-10 md:px-8 md:py-8">
      <h1 className="text-2xl font-bold">Matches</h1>
      <p className="text-sm text-muted">
        {matches.length ? `${matches.length} mutual ${matches.length === 1 ? 'match' : 'matches'}. ${isSeeker ? 'These companies can now reach you.' : 'Contact details are unlocked.'}` : 'Mutual likes show up here.'}
      </p>

      {matches.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No matches yet"
          action={<Link to="/discover" className="inline-flex h-11 items-center rounded-full bg-brand-gradient px-6 text-sm font-semibold text-white shadow-brand">{isSeeker ? 'Discover jobs' : 'Review candidates'}</Link>}
        >
          {isSeeker
            ? 'Like jobs you would take. When the company likes you back, you will match here.'
            : 'Swipe right on candidates who liked your jobs to match with them.'}
        </EmptyState>
      ) : (
        <>
          {fresh.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-xs font-bold tracking-wider text-brand-600 uppercase">New</h2>
              <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
                {fresh.map((m) => (
                  <Link key={m.id} to={`/matches/${m.id}`} className="flex w-20 shrink-0 flex-col items-center gap-2 text-center">
                    <div className="rounded-[22px] bg-brand-gradient p-[3px]">
                      <div className="rounded-[19px] bg-surface p-[2px]">{face(m, 'size-16 text-lg')}</div>
                    </div>
                    <span className="line-clamp-1 text-xs font-semibold">{isSeeker ? m.job.company : firstName(m.candidate.name)}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-6">
            <h2 className="mb-3 text-xs font-bold tracking-wider text-subtle uppercase">All matches</h2>
            <div className="overflow-hidden rounded-[24px] bg-surface shadow-card ring-1 ring-line/60">
              {matches.map((m) => (
                <Link key={m.id} to={`/matches/${m.id}`} className="flex items-center gap-3.5 border-b border-line px-4 py-3.5 last:border-b-0 hover:bg-canvas active:bg-soft">
                  {face(m, 'size-12 text-base')}
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate font-bold">
                      {title(m)}
                      {m.is_new && <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white uppercase">New</span>}
                    </p>
                    <p className="truncate text-sm text-muted">{subtitle(m)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs text-subtle">{timeAgo(m.created_at)}</span>
                    <ChevronRight className="size-4 text-subtle" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
