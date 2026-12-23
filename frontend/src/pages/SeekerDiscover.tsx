import { RotateCcw, SearchCheck } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { JobCardView } from '../components/cards/JobCardView'
import { JobDetails } from '../components/cards/JobDetails'
import { ProfileGate } from '../components/ProfileGate'
import { ActionBar } from '../components/swipe/ActionBar'
import { SwipeDeck, type SwipeDeckHandle } from '../components/swipe/SwipeDeck'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Sheet } from '../components/ui/Sheet'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api, ApiError } from '../lib/api'
import type { JobCard } from '../lib/types'

const PAGE_SIZE = 15

export default function SeekerDiscover() {
  const { profile, refreshNewMatches } = useAuth()
  const toast = useToast()
  const deckRef = useRef<SwipeDeckHandle>(null)

  const [cards, setCards] = useState<JobCard[]>([])
  const [loading, setLoading] = useState(true)
  const [exhausted, setExhausted] = useState(false)
  const [details, setDetails] = useState<JobCard | null>(null)

  const swiped = useRef(new Set<number>())
  const fetching = useRef(false)

  const loadMore = useCallback(async () => {
    if (fetching.current) return
    fetching.current = true
    try {
      const feed = await api.jobFeed(PAGE_SIZE)
      setCards((current) => {
        const known = new Set([...current.map((c) => c.id), ...swiped.current])
        const fresh = feed.filter((j) => !known.has(j.id))
        if (fresh.length === 0) setExhausted(true)
        return [...current, ...fresh]
      })
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      fetching.current = false
      setLoading(false)
    }
  }, [toast])

  const canSwipe = !!profile?.is_complete

  useEffect(() => {
    if (canSwipe) loadMore()
    else setLoading(false)
  }, [canSwipe, loadMore])

  // Top up the deck before it runs out
  useEffect(() => {
    if (canSwipe && !loading && !exhausted && cards.length > 0 && cards.length <= 3) loadMore()
  }, [cards.length, canSwipe, loading, exhausted, loadMore])

  const onSwipe = useCallback((job: JobCard, like: boolean) => {
    swiped.current.add(job.id)
    setCards((c) => c.filter((x) => x.id !== job.id))

    api.swipeJob(job.id, like)
      .then((res) => {
        // Usually the recruiter completes the match; the celebration then arrives via the new-match poll
        if (res.is_match) refreshNewMatches()
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 409) return // already swiped elsewhere
        toast(e.message, 'error')
        swiped.current.delete(job.id)
        setCards((c) => [job, ...c])
      })
  }, [toast, refreshNewMatches])

  const restart = () => {
    setExhausted(false)
    setLoading(true)
    loadMore()
  }

  if (!canSwipe) return <ProfileGate />
  if (loading && cards.length === 0) return <PageLoader />

  const top = cards[0]

  return (
    <div className="flex h-full flex-col px-4 pt-1 pb-4 md:px-8 md:py-8">
      <div className="mx-auto mb-5 hidden w-full max-w-[400px] md:block">
        <h1 className="text-2xl font-bold">Discover</h1>
        <p className="text-sm text-muted">Roles picked for your skills. Swipe right to show interest.</p>
      </div>

      {top ? (
        <>
          <div className="relative mx-auto min-h-0 w-full max-w-[400px] flex-1 md:max-h-[600px]">
            <SwipeDeck ref={deckRef} items={cards} getKey={(j) => j.id} onSwipe={onSwipe} renderCard={(job) => <JobCardView job={job} />} />
          </div>
          <div className="mx-auto mt-5 w-full max-w-[400px]">
            <ActionBar onPass={() => deckRef.current?.swipe(false)} onLike={() => deckRef.current?.swipe(true)} onInfo={() => setDetails(top)} />
            <p className="mt-4 hidden text-center text-xs text-subtle md:block">Tip: use ← and → on your keyboard</p>
          </div>
        </>
      ) : (
        <div className="grid flex-1 place-items-center">
          <EmptyState
            icon={SearchCheck}
            title="You're all caught up"
            action={<Button variant="secondary" onClick={restart}><RotateCcw className="size-4" /> Check again</Button>}
          >
            You've seen every open role for now. New jobs show up here as soon as they're posted.
          </EmptyState>
        </div>
      )}

      <Sheet open={!!details} onClose={() => setDetails(null)} title="Job details">
        {details && (
          <>
            <JobDetails job={details} matchedSkills={details.matched_skills} />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => { setDetails(null); setTimeout(() => deckRef.current?.swipe(false), 250) }}>Pass</Button>
              <Button onClick={() => { setDetails(null); setTimeout(() => deckRef.current?.swipe(true), 250) }}>I'm interested</Button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  )
}
