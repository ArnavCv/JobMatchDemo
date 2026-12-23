import { ArrowLeft, Check, Copy, ExternalLink, Mail, MailCheck, SearchX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { CandidateDetails } from '../components/cards/CandidateDetails'
import { JobDetails } from '../components/cards/JobDetails'
import { CompanyTile } from '../components/cards/JobCardView'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Sheet } from '../components/ui/Sheet'
import { PageLoader } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { firstName, hostOf, splitSkills } from '../lib/format'
import type { Match } from '../lib/types'

export default function MatchDetail() {
  const { id } = useParams()
  const { user, profile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [match, setMatch] = useState<Match | null>(null)
  const [missing, setMissing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.match(Number(id)).then(setMatch).catch(() => setMissing(true))
  }, [id])

  if (missing) {
    return <EmptyState icon={SearchX} title="Match not found" action={<Link to="/matches" className="font-semibold text-brand-600">Back to matches</Link>} />
  }
  if (!match || !user) return <PageLoader />

  const isSeeker = user.role === 'job_seeker'
  // Seekers deal with the company; the recruiter's own details are never sent to them
  const candidate = match.candidate
  const company = match.job.company ?? 'the company'
  const otherName = isSeeker ? company : firstName(candidate.name)
  const subject = encodeURIComponent(`JobMatch: ${match.job.title}`)
  const matchedOn = match.created_at ? new Date(match.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : ''

  // Which of the job's skills the candidate has, for highlighting
  const candidateSkills = new Set(splitSkills(match.candidate_profile?.skills).map((s) => s.toLowerCase()))
  const overlap = splitSkills(match.job.skills).filter((s) => candidateSkills.has(s.toLowerCase()))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(candidate.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast(candidate.email)
    }
  }

  const unmatch = async () => {
    setBusy(true)
    try {
      await api.unmatch(match.id)
      toast('Unmatched')
      navigate('/matches', { replace: true })
    } catch (e) {
      toast((e as Error).message, 'error')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-2 pb-10 md:px-8 md:py-8">
      <Link to="/matches" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Matches
      </Link>

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <div className="space-y-5">
          {/* Match header + contact */}
          <section className="overflow-hidden rounded-[24px] bg-surface shadow-card ring-1 ring-line/60">
            <div className="flex flex-col items-center bg-brand-gradient px-6 pt-7 pb-6 text-center text-white">
              <div className="flex items-center">
                <Avatar name={user.name} src={profile?.profile_picture_url} className="size-16 text-lg ring-4 ring-white/80" />
                <div className="-ml-2">
                  {isSeeker
                    ? <CompanyTile company={match.job.company} src={match.job.logo_url} className="size-16 text-xl ring-4 ring-white/80" />
                    : <Avatar name={match.candidate.name} src={match.candidate_profile?.profile_picture_url} className="size-16 text-lg ring-4 ring-white/80" />}
                </div>
              </div>
              <p className="mt-3 text-lg font-bold">You matched with {otherName}</p>
              <p className="text-sm text-white/85">for {match.job.title} · {matchedOn}</p>
              {match.status === 'unmatched' && <p className="mt-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">This match was ended</p>}
            </div>

            {isSeeker ? (
              <div className="p-5">
                <p className="text-xs font-bold tracking-wider text-subtle uppercase">Next steps</p>
                <div className="mt-3 flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-like-soft text-like"><MailCheck className="size-5" /></span>
                  <p className="text-sm leading-relaxed text-muted">
                    {company} can now see your contact details. Their hiring team will reach out at{' '}
                    <span className="font-semibold text-ink">{user.email}</span>.
                  </p>
                </div>
                {match.job.company_website && (
                  <a href={match.job.company_website} target="_blank" rel="noreferrer" className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-soft font-semibold text-ink hover:bg-line">
                    Visit {hostOf(match.job.company_website)} <ExternalLink className="size-4" />
                  </a>
                )}
                <p className="mt-3 text-center text-xs text-muted">Meanwhile, read up on the company and the role.</p>
              </div>
            ) : (
              <div className="p-5">
                <p className="text-xs font-bold tracking-wider text-subtle uppercase">Contact</p>
                <div className="mt-3 flex items-center gap-3">
                  <Avatar name={candidate.name} src={match.candidate_profile?.profile_picture_url} className="size-11 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{candidate.name}</p>
                    <p className="truncate text-sm text-muted">{candidate.email}</p>
                  </div>
                  <button onClick={copy} className="grid size-10 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink" aria-label="Copy email">
                    {copied ? <Check className="size-5 text-like" /> : <Copy className="size-5" />}
                  </button>
                </div>
                <a href={`mailto:${candidate.email}?subject=${subject}`} className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-brand-gradient font-semibold text-white shadow-brand">
                  <Mail className="size-5" /> Email {firstName(candidate.name)}
                </a>
                <p className="mt-3 text-center text-xs text-muted">Reach out to set up a first conversation.</p>
              </div>
            )}
          </section>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-surface shadow-card ring-1 ring-line/60">
          {isSeeker
            ? <JobDetails job={match.job} matchedSkills={overlap} withCover />
            : <CandidateDetails name={candidate.name} profile={match.candidate_profile} matchedSkills={overlap} email={candidate.email} withCover />}
        </section>
      </div>

      {match.status === 'matched' && (
        <div className="mt-8 text-center">
          <button onClick={() => setConfirming(true)} className="text-sm font-semibold text-muted hover:text-nope">Unmatch</button>
        </div>
      )}

      <Sheet open={confirming} onClose={() => setConfirming(false)} title={`Unmatch with ${otherName}?`}>
        <p className="text-sm leading-relaxed text-muted">
          The match will disappear from both of your lists. You won't be able to match on {match.job.title} again.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button variant="danger" onClick={unmatch} loading={busy}>Unmatch</Button>
        </div>
      </Sheet>
    </div>
  )
}
