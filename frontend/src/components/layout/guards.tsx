import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import type { Role } from '../../lib/types'
import { PageLoader } from '../ui/Spinner'
import { AppShell } from './AppShell'
import { PublicLayout } from './PublicLayout'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="h-dvh"><PageLoader /></div>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="h-dvh"><PageLoader /></div>
  if (user) return <Navigate to="/discover" replace />
  return children
}

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  if (user?.role !== role) return <Navigate to="/discover" replace />
  return children
}

/** Info pages live inside the app when signed in, and in the public layout otherwise. */
export function AdaptiveLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="h-dvh"><PageLoader /></div>
  return user ? <AppShell /> : <PublicLayout />
}

