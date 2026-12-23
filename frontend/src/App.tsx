import { Route, Routes } from 'react-router'

import { AppShell } from './components/layout/AppShell'
import { AdaptiveLayout, GuestOnly, HomeRedirect, NotAdmin, RequireAuth, RequireRole } from './components/layout/guards'
import { AuthProvider } from './context/AuthContext'
import { MatchCelebrationProvider } from './context/MatchCelebrationContext'
import { ToastProvider } from './context/ToastContext'
import AdminJobs from './pages/admin/AdminJobs'
import AdminMessages from './pages/admin/AdminMessages'
import AdminOverview from './pages/admin/AdminOverview'
import AdminUsers from './pages/admin/AdminUsers'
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
              <Route index element={<HomeRedirect />} />
              <Route path="discover" element={<NotAdmin><Discover /></NotAdmin>} />
              <Route path="matches" element={<NotAdmin><Matches /></NotAdmin>} />
              <Route path="matches/:id" element={<NotAdmin><MatchDetail /></NotAdmin>} />
              <Route path="profile" element={<NotAdmin><Profile /></NotAdmin>} />
              <Route path="jobs" element={<RequireRole role="recruiter"><MyJobs /></RequireRole>} />

              {/* Admin dashboard: only the admin account gets past RequireRole */}
              <Route path="admin" element={<RequireRole role="admin"><AdminOverview /></RequireRole>} />
              <Route path="admin/users" element={<RequireRole role="admin"><AdminUsers /></RequireRole>} />
              <Route path="admin/jobs" element={<RequireRole role="admin"><AdminJobs /></RequireRole>} />
              <Route path="admin/messages" element={<RequireRole role="admin"><AdminMessages /></RequireRole>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </MatchCelebrationProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
