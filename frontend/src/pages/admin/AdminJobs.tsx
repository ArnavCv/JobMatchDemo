import { BriefcaseBusiness, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { AdminPage, ConfirmSheet } from '../../components/admin/AdminUI'
import { CompanyTile } from '../../components/cards/JobCardView'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Field'
import { PageLoader } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'
import type { AdminJob } from '../../lib/types'

function Num({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-0">
      <p className="font-bold tabular-nums">{value}</p>
      <p className="truncate text-[11px] text-muted">{label}</p>
    </div>
  )
}

export default function AdminJobs() {
  const toast = useToast()
  const [jobs, setJobs] = useState<AdminJob[] | null>(null)
  const [query, setQuery] = useState('')
  const [deleting, setDeleting] = useState<AdminJob | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.admin.jobs().then(setJobs).catch((e) => toast(e.message, 'error'))
  }, [toast])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!jobs || !q) return jobs
    return jobs.filter((j) => [j.title, j.company, j.location, j.recruiter_name].some((s) => s?.toLowerCase().includes(q)))
  }, [jobs, query])

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    try {
      await api.admin.deleteJob(deleting.id)
      setJobs((list) => list?.filter((j) => j.id !== deleting.id) ?? null)
      toast('Job removed')
      setDeleting(null)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminPage title="Jobs" subtitle={jobs ? `${jobs.length} posted across the platform` : undefined}>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, company or recruiter" className="pl-10" />
      </div>

      {!shown ? <PageLoader /> : shown.length === 0 ? (
        <EmptyState icon={BriefcaseBusiness} title="No jobs found">Try a different search.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((j) => (
            <article key={j.id} className="flex min-w-0 flex-col rounded-[20px] bg-surface p-4 shadow-card ring-1 ring-line/60">
              <div className="flex items-start gap-3">
                <CompanyTile company={j.company} src={j.logo_url} className="size-11 text-base ring-1 ring-line" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-bold">{j.title}</h2>
                  <p className="truncate text-xs text-muted">{[j.company, j.location].filter(Boolean).join(' · ')}</p>
                </div>
                <button onClick={() => setDeleting(j)} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-nope/10 hover:text-nope" aria-label={`Remove ${j.title}`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-soft px-3 py-2.5">
                <Num value={j.likes} label="Liked" />
                <Num value={j.passes} label="Passed" />
                <Num value={j.pending} label="To review" />
                <Num value={j.matches} label="Matched" />
              </div>
              <p className="mt-3 truncate text-xs text-muted">
                Posted by <span className="font-semibold text-ink">{j.recruiter_name}</span> · {timeAgo(j.created_at)}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmSheet
        open={!!deleting}
        title="Remove this job?"
        confirmLabel="Remove"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        <span className="font-semibold text-ink">{deleting?.title}</span>
        {deleting?.company ? ` at ${deleting.company}` : ''} will be taken down with its swipes and matches. This can't be undone.
      </ConfirmSheet>
    </AdminPage>
  )
}
