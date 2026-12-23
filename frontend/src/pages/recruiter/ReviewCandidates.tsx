import clsx from 'clsx'
import { BriefcaseBusiness, Plus, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { CandidateCardView } from '../../components/cards/CandidateCardView'
import { CandidateDetails } from '../../components/cards/CandidateDetails'
import { ProfileGate } from '../../components/ProfileGate'
import { ActionBar } from '../../components/swipe/ActionBar'
import { SwipeDeck, type SwipeDeckHandle } from '../../components/swipe/SwipeDeck'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Sheet } from '../../components/ui/Sheet'
import { PageLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import { useCelebrate } from '../../context/MatchCelebrationContext'
import { useToast } from '../../context/ToastContext'
import { api, ApiError } from '../../lib/api'
import type { CandidateCard, JobWithStats } from '../../lib/types'

export default function ReviewCandidates() {
  const { profile, refreshNewMatches } = useAuth()
  const toast = useToast()
  const celebrate = useCelebrate()
  const [params, setParams] = useSearchParams()
  const deckRef = useRef<SwipeDeckHandle>(null)

  const [jobs, setJobs] = useState<JobWithStats[] | null>(null)
  const [candidates, setCandidates] = useState<CandidateCard[]>([])
  const [loadingDeck, setLoadingDeck] = useState(false)
  const [details, setDetails] = useState<CandidateCard | null>(null)

  const canSwipe = !!profile?.is_complete
  const selectedId = Number(params.get('job')) || null
  const selected = jobs?.find((j) => j.id === selectedId) ?? null

  // Load jobs; default to the one with the most people waiting
  useEffect(() => {
    if (!canSwipe) return
    api.myJobs().then((list) => {
      setJobs(list)
      if (!list.some((j) => j.id === selectedId) && list.length) {
        const best = [...list].sort((a, b) => b.pending_review - a.pending_review)[0]
        setParams({ job: String(best.id) }, { replace: true })
      }
    }).catch((e) => toast(e.message, 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSwipe])

  const loadCandidates = useCallback(async (jobId: number) => {
    setLoadingDeck(true)
    try {
      setCandidates(await api.candidates(jobId, 'pending'))
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setLoadingDeck(false)
    }
  }, [toast])

  useEffect(() => {
    if (selectedId) loadCandidates(selectedId)
  }, [selectedId, loadCandidates])

  const bumpPending = (jobId: number, delta: number, matched = 0) =>
    setJobs((list) => list?.map((j) => j.id === jobId ? { ...j, pending_review: j.pending_review + delta, matches: j.matches + matched } : j) ?? null)

  const onSwipe = useCallback((c: CandidateCard, like: boolean) => {
    if (!selectedId) return
    const jobId = selectedId
    setCandidates((list) => list.filter((x) => x.user.id !== c.user.id))
    bumpPending(jobId, -1)

    api.swipeCandidate(jobId, c.user.id, like)
      .then(async (res) => {
        if (res.is_match && res.match_id) {
          bumpPending(jobId, 0, 1)
          refreshNewMatches()
          celebrate(await api.match(res.match_id))
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 409) return
        toast(e.message, 'error')
        bumpPending(jobId, 1)
        setCandidates((list) => [c, ...list])
      })
  }, [selectedId, toast, celebrate, refreshNewMatches])

  if (!canSwipe) return <ProfileGate />
  if (!jobs) return <PageLoader />

  if (jobs.length === 0) {
    return (
      <div className="grid h-full place-items-center">
        <EmptyState
          icon={BriefcaseBusiness}
          title="Post your first job"
          action={<Link to="/jobs?new=1" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-gradient px-6 text-sm font-semibold text-white shadow-brand"><Plus className="size-4" />Post a job</Link>}
        >
          Candidates who like your job show up here for you to review.
        </EmptyState>
      </div>
    )
  }

  const top = candidates[0]
  const otherWithPending = jobs.find((j) => j.id !== selectedId && j.pending_review > 0)

  return (
    <div className="flex h-full flex-col pt-1 pb-4 md:py-8">
      <div className="mx-auto w-full max-w-[400px] px-4 md:max-w-3xl md:px-8">
        <div className="mb-3 hidden md:block">
          <h1 className="text-2xl font-bold">Review candidates</h1>
          <p className="text-sm text-muted">People who liked your job. Swipe right to match and share contact details.</p>
        </div>
      </div>

      {/* Job switcher */}
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto px-4 md:mx-auto md:w-full md:max-w-3xl md:flex-wrap md:px-8">
        {jobs.map((job) => (
          <button
            key={job.id}
            onClick={() => setParams({ job: String(job.id) })}
            className={clsx(
              'flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition',
              job.id === selectedId ? 'bg-ink text-white' : 'bg-surface text-muted ring-1 ring-line hover:text-ink',
            )}
          >
            {job.title}
            {job.pending_review > 0 && (
              <span className={clsx('grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px]', job.id === selectedId ? 'bg-white text-ink' : 'bg-brand-500 text-white')}>
                {job.pending_review}
              </span>
            )}
          </button>
        ))}
      </div>

      {loadingDeck ? (
        <PageLoader />
      ) : top ? (
        <div className="flex min-h-0 flex-1 flex-col px-4">
          <div className="relative mx-auto min-h-0 w-full max-w-[400px] flex-1 md:max-h-[600px]">
            <SwipeDeck ref={deckRef} items={candidates} getKey={(c) => c.user.id} onSwipe={onSwipe} renderCard={(c) => <CandidateCardView candidate={c} />} />
          </div>
          <div className="mx-auto mt-5 w-full max-w-[400px]">
            <ActionBar onPass={() => deckRef.current?.swipe(false)} onLike={() => deckRef.current?.swipe(true)} onInfo={() => setDetails(top)} />
            <p className="mt-4 hidden text-center text-xs text-subtle md:block">Tip: use ← and → on your keyboard</p>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 place-items-center">
          <EmptyState
            icon={UsersRound}
            title="No one new to review"
            action={otherWithPending
              ? <Button variant="secondary" onClick={() => setParams({ job: String(otherWithPending.id) })}>Review {otherWithPending.title} ({otherWithPending.pending_review})</Button>
              : <Link to="/jobs" className="font-semibold text-brand-600">Go to my jobs</Link>}
          >
            {selected ? `You've reviewed everyone who liked ${selected.title}. New candidates appear here when they swipe right on it.` : ''}
          </EmptyState>
        </div>
      )}

      <Sheet open={!!details} onClose={() => setDetails(null)} title="Candidate">
        {details && (
          <>
            <CandidateDetails name={details.user.name} profile={details.profile} matchedSkills={details.matched_skills} />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => { setDetails(null); setTimeout(() => deckRef.current?.swipe(false), 250) }}>Pass</Button>
              <Button onClick={() => { setDetails(null); setTimeout(() => deckRef.current?.swipe(true), 250) }}>Match</Button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  )
}
