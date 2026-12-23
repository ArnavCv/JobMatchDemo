import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'

import { MatchCelebration } from '../components/swipe/MatchCelebration'
import { api } from '../lib/api'
import type { Match } from '../lib/types'
import { useAuth } from './AuthContext'

const CelebrateContext = createContext<(match: Match) => void>(() => {})

const storageKey = (userId: number) => `jobmatch.celebrated.${userId}`

/**
 * Shows the "It's a match" screen. Recruiters complete matches with their swipe, so the seeker
 * finds out through the new-match poll: when the count goes up, the newest uncelebrated match pops up.
 */
export function MatchCelebrationProvider({ children }: { children: ReactNode }) {
  const { user, profile, newMatches } = useAuth()
  const navigate = useNavigate()
  const [current, setCurrent] = useState<Match | null>(null)
  const celebrated = useRef(new Set<number>())

  // Remember what this user has already seen celebrated, across reloads
  useEffect(() => {
    if (!user) return
    const saved = JSON.parse(localStorage.getItem(storageKey(user.id)) ?? '[]') as number[]
    celebrated.current = new Set(saved)
  }, [user])

  const celebrate = useCallback((match: Match) => {
    if (!user || celebrated.current.has(match.id)) return
    celebrated.current.add(match.id)
    localStorage.setItem(storageKey(user.id), JSON.stringify([...celebrated.current]))
    setCurrent(match)
  }, [user])

  const lastCount = useRef(0)
  useEffect(() => {
    const grew = newMatches > lastCount.current
    lastCount.current = newMatches
    if (!grew || !user) return
    api.matches(false)
      .then((list) => {
        const fresh = list.find((m) => m.is_new && !celebrated.current.has(m.id))
        if (fresh) celebrate(fresh)
      })
      .catch(() => {})
  }, [newMatches, user, celebrate])

  const isSeeker = user?.role === 'job_seeker'
  const m = current

  return (
    <CelebrateContext.Provider value={celebrate}>
      {children}
      <MatchCelebration
        open={!!m}
        me={{ name: user?.name ?? '', src: profile?.profile_picture_url }}
        them={isSeeker ? { name: m?.job.company ?? m?.job.title ?? '', src: m?.job.logo_url } : { name: m?.candidate.name ?? '', src: m?.candidate_profile?.profile_picture_url }}
        themSquare={isSeeker}
        subtitle={!m ? '' : isSeeker
          ? `${m.job.company ?? 'The company'} is interested in you for ${m.job.title}. They now have your contact details.`
          : `${m.candidate.name} wants the ${m.job.title} role too. Their contact details are now in your matches.`}
        onView={() => { const id = m?.id; setCurrent(null); navigate(`/matches/${id}`) }}
        onClose={() => setCurrent(null)}
      />
    </CelebrateContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCelebrate = () => useContext(CelebrateContext)
