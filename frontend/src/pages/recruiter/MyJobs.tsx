import { BriefcaseBusiness, Pencil, Plus, ThumbsUp, Trash2, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { CompanyTile } from '../../components/cards/JobCardView'
import { JobFormSheet } from '../../components/JobFormSheet'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Sheet } from '../../components/ui/Sheet'
import { PageLoader } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'
import type { Job, JobWithStats } from '../../lib/types'

function Stat({ icon: Icon, value, label }: { icon: typeof ThumbsUp; value: number; label: string }) {
  return (
    <div className="flex-1 rounded-2xl bg-soft px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-lg font-bold"><Icon className="size-4 text-brand-500" />{value}</p>
      <p className="text-[11px] font-medium text-muted">{label}</p>
    </div>
  )
}

export default function MyJobs() {
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [jobs, setJobs] = useState<JobWithStats[] | null>(null)
  const [editing, setEditing] = useState<Job | null>(null)
  const [formOpen, setFormOpen] = useState(params.get('new') === '1')
  const [deleting, setDeleting] = useState<JobWithStats | null>(null)
  const [busy, setBusy] = useState(false)

  const load = () => api.myJobs().then(setJobs).catch((e) => toast(e.message, 'error'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setFormOpen(true) }
  const closeForm = () => {
    setFormOpen(false)
    if (params.has('new')) setParams({}, { replace: true })
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    try {
      await api.deleteJob(deleting.id)
      setJobs((list) => list?.filter((j) => j.id !== deleting.id) ?? null)
      toast('Job deleted')
      setDeleting(null)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (!jobs) return <PageLoader />

  return (
    <div className="mx-auto max-w-5xl px-4 pt-2 pb-10 md:px-8 md:py-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My jobs</h1>
          <p className="text-sm text-muted">{jobs.length} open {jobs.length === 1 ? 'role' : 'roles'}</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> Post a job</Button>
      </div>

      {jobs.length === 0 ? (
        <EmptyState icon={BriefcaseBusiness} title="No jobs yet" action={<Button onClick={openNew}><Plus className="size-4" /> Post a job</Button>}>
          Post a role and candidates can start swiping on it right away.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <article key={job.id} className="flex min-w-0 flex-col rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60">
              <div className="flex items-start gap-3">
                <CompanyTile company={job.company} className="size-12 text-lg ring-1 ring-line" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-bold">{job.title}</h2>
                  <p className="truncate text-xs text-muted">
                    {[job.company, job.location].filter(Boolean).join(' · ')}
                  </p>
                  <p className="text-xs text-subtle">Posted {timeAgo(job.created_at)}</p>
                </div>
                <button onClick={() => { setEditing(job); setFormOpen(true) }} className="grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink" aria-label="Edit job"><Pencil className="size-4" /></button>
                <button onClick={() => setDeleting(job)} className="grid size-9 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-brand-600" aria-label="Delete job"><Trash2 className="size-4" /></button>
              </div>

              <div className="mt-4 flex gap-2">
                <Stat icon={ThumbsUp} value={job.likes} label="Interested" />
                <Stat icon={UsersRound} value={job.pending_review} label="To review" />
                <Stat icon={BriefcaseBusiness} value={job.matches} label="Matches" />
              </div>

              <Button
                className="mt-4" block
                variant={job.pending_review > 0 ? 'primary' : 'secondary'}
                disabled={job.pending_review === 0}
                onClick={() => navigate(`/discover?job=${job.id}`)}
              >
                {job.pending_review > 0 ? `Review ${job.pending_review} candidate${job.pending_review > 1 ? 's' : ''}` : 'No one to review yet'}
              </Button>
            </article>
          ))}
        </div>
      )}

      <JobFormSheet
        open={formOpen}
        job={editing}
        defaultCompany={jobs[0]?.company ?? ''}
        onClose={closeForm}
        onSaved={() => { closeForm(); load() }}
      />

      <Sheet open={!!deleting} onClose={() => setDeleting(null)} title="Delete this job?">
        <p className="text-sm leading-relaxed text-muted">
          <span className="font-semibold text-ink">{deleting?.title}</span> will be removed along with its swipes and matches. This can't be undone.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete} loading={busy}>Delete</Button>
        </div>
      </Sheet>
    </div>
  )
}
