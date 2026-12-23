import { Link, NavLink, Outlet } from 'react-router'
import clsx from 'clsx'

import { Footer } from './Footer'
import { infoNav } from './nav'
import { Wordmark } from './Wordmark'

/** For About / Terms / Contact when nobody is signed in. */
export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 pt-safe backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link to="/login"><Wordmark /></Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {infoNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => clsx(
                'rounded-full px-4 py-2 text-sm font-semibold transition',
                isActive ? 'bg-brand-50 text-brand-600' : 'text-muted hover:text-ink',
              )}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-soft">Log in</Link>
            <Link to="/register" className="hidden rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-brand sm:block">Sign up</Link>
          </div>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
