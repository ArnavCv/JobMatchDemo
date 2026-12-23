import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { api, ApiError, setUnauthorizedHandler, tokenStore } from '../lib/api'
import type { MyProfile, SignupRole, User } from '../lib/types'

interface AuthState {
  user: User | null
  profile: MyProfile | null
  loading: boolean
  newMatches: number
  /** Admin only: contact messages not handled yet */
  openMessages: number
  login: (email: string, password: string) => Promise<void>
  register: (data: { name: string; email: string; password: string; role: SignupRole }) => Promise<void>
  logout: () => void
  setProfile: (profile: MyProfile | null) => void
  refreshNewMatches: () => void
  refreshOpenMessages: () => void
}

const AuthContext = createContext<AuthState | null>(null)

async function loadProfile(): Promise<MyProfile | null> {
  try {
    return await api.myProfile()
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [loading, setLoading] = useState(() => !!tokenStore.get())
  const [newMatches, setNewMatches] = useState(0)
  const [openMessages, setOpenMessages] = useState(0)

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    setProfile(null)
    setNewMatches(0)
    setOpenMessages(0)
  }, [])

  useEffect(() => setUnauthorizedHandler(logout), [logout])

  const loadSession = useCallback(async () => {
    const me = await api.me()
    // The admin account has no profile or matches of its own
    const myProfile = me.role === 'admin' ? null : await loadProfile()
    setUser(me)
    setProfile(myProfile)
  }, [])

  // Restore the session on first load
  useEffect(() => {
    if (!tokenStore.get()) return
    loadSession()
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [loadSession, logout])

  const refreshNewMatches = useCallback(() => {
    api.newMatchCount().then((r) => setNewMatches(r.new_matches)).catch(() => {})
  }, [])

  // Keep the Matches badge fresh while logged in
  useEffect(() => {
    if (!user || user.role === 'admin') return
    refreshNewMatches()
    const id = setInterval(refreshNewMatches, 10000)
    return () => clearInterval(id)
  }, [user, refreshNewMatches])

  const refreshOpenMessages = useCallback(() => {
    api.admin.stats().then((s) => setOpenMessages(s.open_messages)).catch(() => {})
  }, [])

  // Admin: keep the Messages badge fresh
  useEffect(() => {
    if (user?.role !== 'admin') return
    refreshOpenMessages()
    const id = setInterval(refreshOpenMessages, 30000)
    return () => clearInterval(id)
  }, [user, refreshOpenMessages])

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await api.login(email, password)
    tokenStore.set(access_token)
    await loadSession()
  }, [loadSession])

  const register = useCallback(async (data: { name: string; email: string; password: string; role: SignupRole }) => {
    await api.register(data)
    await login(data.email, data.password)
  }, [login])

  const value = useMemo(
    () => ({ user, profile, loading, newMatches, openMessages, login, register, logout, setProfile, refreshNewMatches, refreshOpenMessages }),
    [user, profile, loading, newMatches, openMessages, login, register, logout, refreshNewMatches, refreshOpenMessages],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
