import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { useAuth } from '../../context/AuthContext'
import { ApiError } from '../../lib/api'
import { AuthLayout } from './AuthLayout'

// Seeded accounts (backend/app/seed.py), shown only in development builds
const DEMO_ACCOUNTS = [
  { label: 'Job seeker', email: 'aisha@demo.com' },
  { label: 'Recruiter', email: 'rachel@techcorp.com' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate((location.state as { from?: string } | null)?.from ?? '/discover', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError && err.status === 403 ? 'Wrong email or password.' : (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to pick up where you left off.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">
          <Input type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password">
          <div className="relative">
            <Input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className="pr-12" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-subtle hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </Field>

        {error && <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{error}</p>}

        <Button type="submit" size="lg" block loading={loading}>Log in</Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to JobMatch? <Link to="/register" className="font-semibold text-brand-600">Create an account</Link>
      </p>

      {import.meta.env.DEV && (
        <div className="mt-8 rounded-2xl border border-dashed border-line p-4">
          <p className="mb-2 text-xs font-semibold text-subtle">Demo accounts (password: password123)</p>
          <div className="flex gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.email} type="button" onClick={() => { setEmail(a.email); setPassword('password123') }} className="flex-1 rounded-xl bg-soft px-3 py-2 text-xs font-semibold text-ink hover:bg-line">
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  )
}
