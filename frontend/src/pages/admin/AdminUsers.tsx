import { FileText, Mic, Search, Trash2, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'

import { AdminPage, ConfirmSheet, RoleBadge, Segmented } from '../../components/admin/AdminUI'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Field'
import { PageLoader } from '../../components/ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { timeAgo } from '../../lib/format'
import type { AdminUser } from '../../lib/types'

type RoleFilter = 'all' | 'job_seeker' | 'recruiter'

function activity(u: AdminUser) {
  return u.role === 'recruiter'
    ? `${u.jobs} ${u.jobs === 1 ? 'job' : 'jobs'} · ${u.swipes} reviewed · ${u.matches} ${u.matches === 1 ? 'match' : 'matches'}`
    : `${u.swipes} swiped · ${u.matches} ${u.matches === 1 ? 'match' : 'matches'}`
}

function ProfileFlags({ u }: { u: AdminUser }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={u.profile_complete ? 'text-like' : 'text-gold'} title={u.profile_complete ? 'Profile complete' : 'Profile incomplete'}>
        {u.profile_complete ? 'Complete' : 'Incomplete'}
      </span>
      {u.has_voice && <Mic className="size-3.5 text-muted" aria-label="Has a voice intro" />}
      {u.has_resume && <FileText className="size-3.5 text-muted" aria-label="Has a resume" />}
    </span>
  )
}

export default function AdminUsers() {
  const toast = useToast()
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [role, setRole] = useState<RoleFilter>('all')
  const [query, setQuery] = useState('')
  const [deleting, setDeleting] = useState<AdminUser | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => {
      api.admin.users({ role: role === 'all' ? undefined : role, q: query.trim() || undefined })
        .then(setUsers)
        .catch((e) => toast(e.message, 'error'))
    }, 200)
    return () => clearTimeout(id)
  }, [role, query, toast])

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    try {
      await api.admin.deleteUser(deleting.id)
      setUsers((list) => list?.filter((u) => u.id !== deleting.id) ?? null)
      toast(`${deleting.name} was removed`)
      setDeleting(null)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminPage title="Users" subtitle={users ? `${users.length} ${users.length === 1 ? 'account' : 'accounts'}` : undefined}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" className="pl-10" />
        </div>
        <Segmented<RoleFilter>
          value={role}
          onChange={setRole}
          options={[{ value: 'all', label: 'All' }, { value: 'job_seeker', label: 'Job seekers' }, { value: 'recruiter', label: 'Recruiters' }]}
          className="self-start"
        />
      </div>

      {!users ? <PageLoader /> : users.length === 0 ? (
        <EmptyState icon={UsersRound} title="No one found">Try a different name or filter.</EmptyState>
      ) : (
        <>
          {/* Phone: cards */}
          <ul className="space-y-3 md:hidden">
            {users.map((u) => (
              <li key={u.id} className="rounded-[20px] bg-surface p-4 shadow-card ring-1 ring-line/60">
                <div className="flex items-start gap-3">
                  <Avatar name={u.name} src={u.picture_url} className="size-11 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.name}</p>
                    <p className="truncate text-xs text-muted">{u.email}</p>
                  </div>
                  <button onClick={() => setDeleting(u)} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-nope/10 hover:text-nope" aria-label={`Remove ${u.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {u.headline && <p className="mt-2 line-clamp-1 text-sm">{u.headline}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                  <RoleBadge role={u.role} />
                  <ProfileFlags u={u} />
                  <span>{activity(u)}</span>
                  <span>Joined {timeAgo(u.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-[24px] bg-surface shadow-card ring-1 ring-line/60 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-soft/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-3 py-3 font-semibold">Role</th>
                  <th className="px-3 py-3 font-semibold">Profile</th>
                  <th className="px-3 py-3 font-semibold">Activity</th>
                  <th className="px-3 py-3 font-semibold">Joined</th>
                  <th className="w-14 px-3 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-line hover:bg-canvas">
                    <td className="max-w-0 px-5 py-3 lg:w-[34%]">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} src={u.picture_url} className="size-9 shrink-0 text-xs" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{u.name}</p>
                          <p className="truncate text-xs text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-3 py-3 text-xs"><ProfileFlags u={u} /></td>
                    <td className="px-3 py-3 text-xs text-muted">{activity(u)}</td>
                    <td className="px-3 py-3 text-xs whitespace-nowrap text-muted">{timeAgo(u.created_at)}</td>
                    <td className="px-3 py-3 text-right">
                      <button onClick={() => setDeleting(u)} className="grid size-8 place-items-center rounded-full text-muted hover:bg-nope/10 hover:text-nope" aria-label={`Remove ${u.name}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmSheet
        open={!!deleting}
        title="Remove this account?"
        confirmLabel="Remove"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        <span className="font-semibold text-ink">{deleting?.name}</span> ({deleting?.email}) will be deleted with their profile,
        {deleting?.role === 'recruiter' ? ' jobs,' : ''} swipes, matches and uploads. This can't be undone.
      </ConfirmSheet>
    </AdminPage>
  )
}
