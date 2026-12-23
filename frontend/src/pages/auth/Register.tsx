import clsx from 'clsx'
import { BriefcaseBusiness, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { useAuth } from '../../context/AuthContext'
import type { SignupRole } from '../../lib/types'
import { AuthLayout } from './AuthLayout'

const ROLES: { value: SignupRole; title: string; text: string; icon: typeof Search }[] = [
  { value: 'job_seeker', title: "I'm looking for work", text: 'Swipe on jobs', icon: Search },
  { value: 'recruiter', title: "I'm hiring", text: 'Post jobs, review people', icon: BriefcaseBusiness },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<SignupRole>('job_seeker')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password, role })
      navigate('/profile', { replace: true, state: { onboarding: true } })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute. Your profile comes next.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {ROLES.map(({ value, title, text, icon: Icon }) => (
            <button
              key={value} type="button" role="radio" aria-checked={role === value}
              onClick={() => setRole(value)}
              className={clsx(
                'flex flex-col items-start rounded-2xl border-2 p-3.5 text-left transition',
                role === value ? 'border-brand-400 bg-brand-50' : 'border-line bg-surface hover:border-brand-200',
              )}
            >
              <Icon className={clsx('mb-2 size-5', role === value ? 'text-brand-500' : 'text-subtle')} />
              <span className="text-sm leading-tight font-bold">{title}</span>
              <span className="mt-0.5 text-xs text-muted">{text}</span>
            </button>
          ))}
        </div>

        <Field label="Full name">
          <Input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </Field>
        <Field label="Email">
          <Input type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password" hint="At least 6 characters.">
          <Input type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" />
        </Field>

        {error && <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{error}</p>}

        <Button type="submit" size="lg" block loading={loading}>Create account</Button>
        <p className="text-center text-xs leading-relaxed text-muted">
          By signing up you agree to our <Link to="/terms" className="font-semibold text-ink underline">Terms & policies</Link>.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to="/login" className="font-semibold text-brand-600">Log in</Link>
      </p>
    </AuthLayout>
  )
}
