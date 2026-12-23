import { Navigate, Route, Routes } from 'react-router'

import { AppShell } from './components/layout/AppShell'
import { AdaptiveLayout, GuestOnly, RequireAuth, RequireRole } from './components/layout/guards'
import { AuthProvider } from './context/AuthContext'
import { MatchCelebrationProvider } from './context/MatchCelebrationContext'
import { ToastProvider } from './context/ToastContext'
import Login from './pages/auth/Login'
import About from './pages/info/About'
import Contact from './pages/info/Contact'
import Terms from './pages/info/Terms'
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

            {/* Inside the app when signed in, public layout otherwise */}
            <Route element={<AdaptiveLayout />}>
              <Route path="about" element={<About />} />
              <Route path="terms" element={<Terms />} />
              <Route path="contact" element={<Contact />} />
            </Route>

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
