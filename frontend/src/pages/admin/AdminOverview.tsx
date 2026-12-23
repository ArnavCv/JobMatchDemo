import { ArrowRight, BriefcaseBusiness, Handshake, Inbox, Percent, RefreshCw, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'

import { ActivityChart } from '../../components/admin/ActivityChart'
import { AdminPage, Panel, pct, StatTile } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'
import type { AdminMatch, AdminMessage, AdminStats } from '../../lib/types'

/** Horizontal bar with the value at its tip. One hue: these are magnitudes, not categories. */
function BarRow({ label, value, max, note }: { label: string; value: number; max: number; note?: string }) {
  const width = max > 0 ? (value / max) * 100 : 0
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <span className="truncate font-medium">{label}</span>
        {note && <span className="shrink-0 text-xs text-muted">{note}</span>}
      </div>
      <div className="flex items-center gap-2">
        <div className="h-3 min-w-0 flex-1">
          <div className="h-full rounded-r-[4px] bg-brand-500" style={{ width: `${Math.max(width, value > 0 ? 2 : 0)}%` }} />
        </div>
        <span className="w-8 shrink-0 text-right text-sm font-bold tabular-nums">{value}</span>
      </div>
    </div>
  )
}

function Meter({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted tabular-nums"><span className="font-bold text-ink">{value}</span> of {total}</span>
      </div>
      <div className="h-2 rounded-full bg-soft">
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
      </div>
    </div>
  )
}

export default function AdminOverview() {
  const toast = useToast()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [matches, setMatches] = useState<AdminMatch[]>([])
  const [messages, setMessages] = useState<AdminMessage[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(() => {
    setRefreshing(true)
    return Promise.all([api.admin.stats(), api.admin.matches(5), api.admin.messages()])
      .then(([s, m, msgs]) => { setStats(s); setMatches(m); setMessages(msgs.filter((x) => !x.resolved).slice(0, 3)) })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setRefreshing(false))
  }, [toast])

  useEffect(() => { load() }, [load])

  if (!stats) return <PageLoader />

  const users = stats.seekers + stats.recruiters
  const reviewed = stats.recruiter_likes + stats.recruiter_passes
  const funnelMax = Math.max(stats.seeker_likes, 1)

  return (
    <AdminPage
      title="Overview"
      subtitle="How JobMatch is doing right now"
      actions={
        <button onClick={load} disabled={refreshing} className="inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-muted ring-1 ring-line hover:bg-surface hover:text-ink">
          <RefreshCw className={refreshing ? 'size-4 animate-spin' : 'size-4'} /> Refresh
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatTile icon={UsersRound} label="Users" value={users} note={`${stats.seekers} seekers · ${stats.recruiters} recruiters`} />
        <StatTile icon={BriefcaseBusiness} label="Open jobs" value={stats.jobs} note={`${stats.pending_reviews} candidates waiting`} />
        <StatTile icon={Handshake} label="Matches" value={stats.matches} note={`+${stats.new_matches_7d} this week`} />
        <StatTile icon={Percent} label="Match rate" value={pct(stats.match_rate)} note="of likes end in a match" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <ActivityChart data={stats.activity} />
        </Panel>

        <Panel title="From interest to match" subtitle="Every like a job seeker has sent">
          <div className="space-y-4">
            <BarRow label="Seekers liked a job" value={stats.seeker_likes} max={funnelMax} note={`${pct(stats.like_rate)} of swipes`} />
            <BarRow label="Recruiter reviewed" value={reviewed} max={funnelMax} note={`${stats.pending_reviews} waiting`} />
            <BarRow label="Matched" value={stats.matches + stats.unmatched} max={funnelMax} note={stats.unmatched ? `${stats.unmatched} unmatched since` : undefined} />
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Most wanted jobs" subtitle="By likes from job seekers" action={<Link to="/admin/jobs" className="text-xs font-semibold text-brand-600">All jobs</Link>}>
          <div className="space-y-4">
            {stats.top_jobs.map((j) => (
              <BarRow
                key={j.id}
                label={`${j.title}${j.company ? ` · ${j.company}` : ''}`}
                value={j.likes}
                max={Math.max(stats.top_jobs[0]?.likes ?? 1, 1)}
                note={j.matches ? `${j.matches} matched` : undefined}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Profiles" subtitle={`${stats.new_users_7d} new ${stats.new_users_7d === 1 ? 'user' : 'users'} this week`}>
          <div className="space-y-4">
            <Meter label="Complete profiles" value={stats.complete_profiles} total={users} />
            <Meter label="Voice intros" value={stats.voice_intros} total={users} />
            <Meter label="Resumes uploaded" value={stats.resumes} total={stats.seekers} />
          </div>
        </Panel>

        <Panel title="Latest matches" action={<Handshake className="size-4 text-subtle" />}>
          {matches.length === 0 ? (
            <p className="text-sm text-muted">No matches yet.</p>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {matches.map((m) => (
                <li key={m.id} className="py-2.5">
                  <p className="truncate text-sm font-semibold">
                    {m.candidate_name} <span className="font-normal text-muted">and</span> {m.recruiter_name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {m.job_title}{m.company ? ` · ${m.company}` : ''} · {timeAgo(m.created_at)}
                    {m.status === 'unmatched' && <span className="font-semibold text-nope"> · unmatched</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-4"
        title="Messages waiting"
        subtitle={stats.open_messages ? `${stats.open_messages} open from the Contact page` : 'Inbox is clear'}
        action={<Link to="/admin/messages" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600">Open inbox <ArrowRight className="size-3.5" /></Link>}
      >
        {messages.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted"><Inbox className="size-4" /> Nothing to reply to.</div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {messages.map((m) => (
              <Link key={m.id} to="/admin/messages" className="min-w-0 rounded-2xl bg-soft p-4 transition hover:bg-brand-50">
                <p className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span className="truncate font-semibold text-ink">{m.name}</span>
                  <span className="shrink-0">{timeAgo(m.created_at)}</span>
                </p>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted">{m.message}</p>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </AdminPage>
  )
}
