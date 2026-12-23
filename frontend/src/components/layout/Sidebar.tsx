import clsx from 'clsx'
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link, NavLink } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import { roleLabel } from '../../lib/format'
import { Avatar } from '../ui/Avatar'
import { infoNav, mainNav, type NavItem } from './nav'
import { Wordmark } from './Wordmark'

function SideLink({ item, collapsed, badge }: { item: NavItem; collapsed: boolean; badge?: number }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) => clsx(
        'group relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition',
        isActive ? 'bg-brand-50 text-brand-600' : 'text-muted hover:bg-soft hover:text-ink',
        collapsed && 'justify-center px-0',
      )}
    >
      <Icon className="size-5 shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!!badge && (
        <span className={clsx(
          'grid min-w-5 place-items-center rounded-full bg-brand-500 px-1.5 text-[11px] font-bold text-white',
          collapsed ? 'absolute top-1 right-1.5 h-4 min-w-4 px-1 text-[10px]' : 'ml-auto h-5',
        )}>
          {badge}
        </span>
      )}
    </NavLink>
  )
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { user, profile, newMatches, openMessages, logout } = useAuth()
  if (!user) return null

  return (
    <aside
      className={clsx(
        'hidden h-full shrink-0 flex-col border-r border-line bg-surface py-5 transition-[width] duration-300 md:flex',
        collapsed ? 'w-20 px-3' : 'w-64 px-4',
      )}
    >
      <div className={clsx('mb-8 flex items-center', collapsed ? 'flex-col gap-4' : 'justify-between px-2')}>
        <Wordmark compact={collapsed} />
        <button
          onClick={onToggle}
          className="grid size-9 place-items-center rounded-xl text-muted hover:bg-soft hover:text-ink"
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {mainNav(user.role).map((item) => (
          <SideLink key={item.to} item={item} collapsed={collapsed} badge={item.badge === 'matches' ? newMatches : item.badge === 'messages' ? openMessages : undefined} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1">
        {!collapsed && <p className="px-3 pb-1 text-[11px] font-bold tracking-wider text-subtle uppercase">JobMatch</p>}
        {infoNav.map((item) => <SideLink key={item.to} item={item} collapsed={collapsed} />)}

        <div className={clsx('mt-4 flex items-center gap-3 border-t border-line pt-4', collapsed && 'flex-col')}>
          {/* Picture and name open your profile (the admin account has none, so it goes to the dashboard) */}
          <Link
            to={user.role === 'admin' ? '/admin' : '/profile'}
            title={collapsed ? 'Your profile' : undefined}
            className={clsx('group flex min-w-0 items-center gap-3 rounded-2xl', collapsed ? 'justify-center' : 'flex-1 -m-1.5 p-1.5 hover:bg-soft')}
          >
            <Avatar name={user.name} src={profile?.profile_picture_url} className="size-10 shrink-0 text-sm ring-brand-200 transition group-hover:ring-2" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold group-hover:text-brand-600">{user.name}</p>
                <p className="truncate text-xs text-muted"><span className="group-hover:hidden">{roleLabel(user.role)}</span><span className="hidden text-brand-600 group-hover:inline">{user.role === 'admin' ? 'Open dashboard' : 'View profile'}</span></p>
              </div>
            )}
          </Link>
          <button onClick={logout} className="grid size-9 place-items-center rounded-xl text-muted hover:bg-soft hover:text-nope" title="Log out" aria-label="Log out">
            <LogOut className="size-[18px]" />
          </button>
        </div>
      </div>
    </aside>
  )
}
