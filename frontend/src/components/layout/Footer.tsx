import { Link } from 'react-router'

import { infoNav } from './nav'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-line pb-safe">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-5 py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {YEAR} JobMatch</p>
        <div className="flex gap-5">
          {infoNav.map((item) => <Link key={item.to} to={item.to} className="hover:text-ink">{item.label}</Link>)}
        </div>
      </div>
    </footer>
  )
}
