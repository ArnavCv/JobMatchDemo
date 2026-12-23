import { CircleHelp, LogOut } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import { Sheet } from '../ui/Sheet'
import { infoNav } from './nav'
import { Wordmark } from './Wordmark'

export function MobileHeader() {
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-canvas px-5 pt-safe md:hidden" style={{ height: 'calc(56px + env(safe-area-inset-top))' }}>
      <Link to="/discover"><Wordmark /></Link>
      <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full text-muted active:bg-soft" aria-label="More">
        <CircleHelp className="size-6" />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="JobMatch">
        <div className="flex flex-col gap-1">
          {infoNav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="flex h-13 items-center gap-3 rounded-2xl px-3 font-semibold active:bg-soft">
              <Icon className="size-5 text-muted" /> {label}
            </Link>
          ))}
          <button onClick={() => { setOpen(false); logout() }} className="flex h-13 items-center gap-3 rounded-2xl px-3 font-semibold text-brand-600 active:bg-soft">
            <LogOut className="size-5" /> Log out
          </button>
        </div>
      </Sheet>
    </header>
  )
}
