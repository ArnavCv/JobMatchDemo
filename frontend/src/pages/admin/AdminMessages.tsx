import clsx from 'clsx'
import { CheckCheck, Inbox, Mail, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { AdminPage, ConfirmSheet, Segmented } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageLoader } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'
import type { AdminMessage } from '../../lib/types'

type Filter = 'open' | 'resolved' | 'all'

const TOPICS: Record<string, string> = {
  general: 'General',
  support: 'Support',
  recruiting: 'Recruiting',
  privacy: 'Privacy',
}

export default function AdminMessages() {
  const toast = useToast()
  const { refreshOpenMessages } = useAuth()
  const [messages, setMessages] = useState<AdminMessage[] | null>(null)
  const [filter, setFilter] = useState<Filter>('open')
  const [deleting, setDeleting] = useState<AdminMessage | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    api.admin.messages().then(setMessages).catch((e) => toast(e.message, 'error'))
  }, [toast])

  const shown = useMemo(
    () => messages?.filter((m) => filter === 'all' || (filter === 'open' ? !m.resolved : m.resolved)),
    [messages, filter],
  )
  const openCount = messages?.filter((m) => !m.resolved).length ?? 0

  const toggle = async (m: AdminMessage) => {
    setBusyId(m.id)
    try {
      const updated = await api.admin.resolveMessage(m.id, !m.resolved)
      setMessages((list) => list?.map((x) => (x.id === m.id ? updated : x)) ?? null)
      refreshOpenMessages()
      toast(updated.resolved ? 'Marked as resolved' : 'Moved back to open')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusyId(deleting.id)
    try {
      await api.admin.deleteMessage(deleting.id)
      setMessages((list) => list?.filter((x) => x.id !== deleting.id) ?? null)
      refreshOpenMessages()
      toast('Message deleted')
      setDeleting(null)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AdminPage
      title="Messages"
      subtitle={messages ? (openCount ? `${openCount} waiting for a reply` : 'All caught up') : undefined}
      actions={
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[{ value: 'open', label: 'Open' }, { value: 'resolved', label: 'Resolved' }, { value: 'all', label: 'All' }]}
        />
      }
    >
      {!shown ? <PageLoader /> : shown.length === 0 ? (
        <EmptyState icon={Inbox} title={filter === 'open' ? 'Inbox is clear' : 'Nothing here'}>
          {filter === 'open' ? 'New messages from the Contact page show up here.' : 'No messages match this filter.'}
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {shown.map((m) => (
            <article key={m.id} className={clsx('flex min-w-0 flex-col rounded-[20px] bg-surface p-5 shadow-card ring-1 ring-line/60', m.resolved && 'opacity-70')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{m.name}</p>
                  <a href={`mailto:${m.email}`} className="block truncate text-xs text-brand-600 hover:underline">{m.email}</a>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-semibold text-muted">{TOPICS[m.topic] ?? m.topic}</span>
                  <span className="text-[11px] text-subtle">{timeAgo(m.created_at)}</span>
                </div>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed whitespace-pre-line">{m.message}</p>
              {m.user_id && <p className="mt-2 text-xs text-muted">Sent while signed in to JobMatch</p>}

              <div className="mt-4 flex items-center gap-2">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to JobMatch')}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-gradient px-3.5 text-sm font-semibold text-white shadow-brand"
                >
                  <Mail className="size-4" /> Reply
                </a>
                <Button variant="secondary" size="sm" loading={busyId === m.id && !deleting} onClick={() => toggle(m)}>
                  {m.resolved ? <><RotateCcw className="size-4" /> Reopen</> : <><CheckCheck className="size-4" /> Resolve</>}
                </Button>
                <button onClick={() => setDeleting(m)} className="ml-auto grid size-9 place-items-center rounded-full text-muted hover:bg-nope/10 hover:text-nope" aria-label="Delete message">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmSheet
        open={!!deleting}
        title="Delete this message?"
        confirmLabel="Delete"
        busy={busyId === deleting?.id}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        The message from <span className="font-semibold text-ink">{deleting?.name}</span> will be deleted for good.
      </ConfirmSheet>
    </AdminPage>
  )
}
