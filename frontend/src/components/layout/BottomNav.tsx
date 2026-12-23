import clsx from 'clsx'
import { NavLink } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import { mainNav } from './nav'

export function BottomNav() {
  const { user, newMatches, openMessages } = useAuth()
  if (!user) return null

  return (
    <nav className="shrink-0 border-t border-line bg-surface/95 pb-safe backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md">
        {mainNav(user.role).map(({ to, label, icon: Icon, badge, end }) => {
          const count = badge === 'matches' ? newMatches : badge === 'messages' ? openMessages : 0
          return (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => clsx(
              'relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition',
              isActive ? 'text-brand-500' : 'text-subtle',
            )}
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  <Icon className="size-6" strokeWidth={isActive ? 2.4 : 1.9} />
                  {count > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white ring-2 ring-surface">
                      {count}
                    </span>
                  )}
                </span>
                {label}
              </>
            )}
          </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
