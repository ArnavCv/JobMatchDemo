import { Navigate, Route, Routes } from 'react-router'

import { AppShell } from './components/layout/AppShell'
import { GuestOnly, RequireAuth, RequireRole } from './components/layout/guards'
import { AuthProvider } from './context/AuthContext'
import { MatchCelebrationProvider } from './context/MatchCelebrationContext'
import { ToastProvider } from './context/ToastContext'
import Login from './pages/auth/Login'
import MatchDetail from './pages/MatchDetail'
import Matches from './pages/Matches'
import Register from './pages/auth/Register'
import Discover from './pages/Discover'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import MyJobs from './pages/recruiter/MyJobs'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MatchCelebrationProvider>
          <Routes>
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

            <Route element={<RequireAuth><AppShell /></RequireAuth>}>
              <Route index element={<Navigate to="/discover" replace />} />
              <Route path="discover" element={<Discover />} />
              <Route path="matches" element={<Matches />} />
              <Route path="matches/:id" element={<MatchDetail />} />
              <Route path="profile" element={<Profile />} />
              <Route path="jobs" element={<RequireRole role="recruiter"><MyJobs /></RequireRole>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </MatchCelebrationProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
