import clsx from 'clsx'
import { Camera, ChevronRight, FileText, LogOut, Sparkles, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { infoNav } from '../components/layout/nav'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Field, Input, Textarea } from '../components/ui/Field'
import { SkillsInput } from '../components/ui/SkillsInput'
import { VoiceRecorder } from '../components/voice/VoiceRecorder'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api, mediaUrl } from '../lib/api'
import { roleLabel } from '../lib/format'
import type { MyProfile, ProfileInput } from '../lib/types'

function Card({ title, subtitle, children, className }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={clsx('rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60 sm:p-6', className)}>
      <h2 className="text-base font-bold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

const empty = { headline: '', location: '', skills: '', experience: '' }

export default function Profile() {
  const { user, profile, setProfile, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const onboarding = (location.state as { onboarding?: boolean } | null)?.onboarding

  const isSeeker = user?.role === 'job_seeker'
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<'picture' | 'resume' | null>(null)
  const pictureInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)

  // Fill the form when the profile first loads (not after every upload, which would wipe unsaved edits)
  useEffect(() => {
    setForm({
      headline: profile?.headline ?? '',
      location: profile?.location ?? '',
      skills: profile?.skills ?? '',
      experience: profile?.experience ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id])

  if (!user) return null

  const required = isSeeker ? (['headline', 'skills', 'experience'] as const) : (['headline'] as const)
  const done = required.filter((f) => form[f].trim()).length
  const wasComplete = !!profile?.is_complete

  const set = (key: keyof typeof empty) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  /** Uploads need a profile row; create an empty one first if this is a brand new account. */
  const ensureProfile = async (): Promise<void> => {
    if (!profile) setProfile(await api.createProfile({}))
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body: ProfileInput = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim() || null]),
    )
    try {
      const saved = profile ? await api.updateProfile(body) : await api.createProfile(body)
      setProfile(saved)
      if (saved.is_complete && !wasComplete) {
        toast("You're all set. Time to start swiping!")
        navigate('/discover')
      } else {
        toast('Profile saved')
      }
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const upload = (kind: 'picture' | 'resume') => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(kind)
    try {
      await ensureProfile()
      const updated: MyProfile = kind === 'picture' ? await api.uploadPicture(file) : await api.uploadResume(file)
      setProfile(updated)
      toast(kind === 'picture' ? 'Photo updated' : 'Resume uploaded')
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setUploading(null)
    }
  }

  const saveVoice = async (file: Blob, filename: string) => {
    try {
      await ensureProfile()
      setProfile(await api.uploadVoiceNote(file, filename))
      toast('Voice intro saved')
    } catch (err) {
      toast((err as Error).message, 'error')
      throw err
    }
  }

  const deleteVoice = async () => {
    try {
      setProfile(await api.deleteVoiceNote())
      toast('Voice intro removed')
    } catch (err) {
      toast((err as Error).message, 'error')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-2 pb-10 md:px-8 md:py-8">
      <h1 className="mb-5 hidden text-2xl font-bold md:block">Your profile</h1>

      {(onboarding || !wasComplete) && (
        <div className="mb-5 flex items-start gap-3 rounded-[20px] bg-brand-gradient p-4 text-white shadow-brand">
          <Sparkles className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">{onboarding ? `Welcome to JobMatch, ${user.name.split(' ')[0]}!` : 'Almost there'}</p>
            <p className="text-sm text-white/90">
              {isSeeker
                ? 'Add a headline, your skills and experience so recruiters know who they are matching with.'
                : 'Add a headline so candidates know who is hiring.'}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/30">
              <div className="h-full rounded-full bg-white transition-[width]" style={{ width: `${(done / required.length) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-white/85">{done} of {required.length} required fields</p>
          </div>
        </div>
      )}

      {/* Phones: identity, details, voice, resume. Desktop: details in the right column. */}
      <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr]">
        {/* "contents" on phones lets these cards interleave with the form via order-*; a normal column on desktop */}
        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <section className="order-1 flex flex-col items-center rounded-[24px] bg-surface p-6 text-center shadow-card ring-1 ring-line/60">
            <div className="relative">
              <Avatar name={user.name} src={profile?.profile_picture_url} className="size-28 text-3xl" />
              <button
                onClick={() => pictureInput.current?.click()}
                disabled={uploading === 'picture'}
                className="absolute right-0 bottom-0 grid size-9 place-items-center rounded-full bg-ink text-white ring-4 ring-surface disabled:opacity-60"
                aria-label="Change photo"
              >
                <Camera className="size-4" />
              </button>
              <input ref={pictureInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={upload('picture')} />
            </div>
            <h2 className="mt-4 text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-muted">{user.email}</p>
            <span className="mt-2 rounded-full bg-soft px-3 py-1 text-xs font-semibold text-muted">{roleLabel(user.role)}</span>
            {profile?.headline && <p className="mt-3 text-sm font-medium">{profile.headline}</p>}
          </section>

          <Card className="order-3" title="Voice intro" subtitle={isSeeker ? 'Optional. Tell recruiters about yourself in your own words.' : 'Optional. Tell candidates about the team.'}>
            <VoiceRecorder existingUrl={profile?.voice_note_url ?? null} onSave={saveVoice} onDelete={deleteVoice} />
          </Card>

          {isSeeker && (
            <Card className="order-4" title="Resume" subtitle="PDF, up to 5 MB.">
              {profile?.resume_url ? (
                <div className="flex items-center gap-3 rounded-2xl bg-soft p-3">
                  <div className="grid size-10 place-items-center rounded-xl bg-surface text-brand-500"><FileText className="size-5" /></div>
                  <a href={mediaUrl(profile.resume_url)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline">Your resume (PDF)</a>
                  <Button variant="secondary" size="sm" onClick={() => resumeInput.current?.click()} loading={uploading === 'resume'}>Replace</Button>
                </div>
              ) : (
                <Button variant="secondary" block onClick={() => resumeInput.current?.click()} loading={uploading === 'resume'}>
                  <Upload className="size-4" /> Upload resume
                </Button>
              )}
              <input ref={resumeInput} type="file" accept="application/pdf" className="hidden" onChange={upload('resume')} />
            </Card>
          )}
        </div>

        <form onSubmit={save} className="order-2 space-y-5">
          <Card title="About you">
            <div className="space-y-4">
              <Field label="Headline" hint={isSeeker ? 'One line, e.g. "Backend engineer who loves clean APIs"' : 'e.g. "Talent partner at TechCorp"'}>
                <Input value={form.headline} onChange={set('headline')} placeholder={isSeeker ? 'What you do, in one line' : 'Your role and company'} maxLength={120} />
              </Field>
              <Field label="Location" optional>
                <Input value={form.location} onChange={set('location')} placeholder="City, or Remote" />
              </Field>
              {isSeeker && (
                <Field label="Skills" hint="Press Enter or comma after each one. Jobs are ranked by how many of these they need.">
                  <SkillsInput value={form.skills} onChange={(v) => setForm((f) => ({ ...f, skills: v }))} placeholder="e.g. python, react, sql" />
                </Field>
              )}
              <Field label={isSeeker ? 'Experience' : 'About you and the team'} optional={!isSeeker}>
                <Textarea
                  value={form.experience} onChange={set('experience')} rows={5}
                  placeholder={isSeeker ? 'Where you have worked, what you built, what you are proud of.' : 'What it is like to work with you.'}
                />
              </Field>
            </div>
          </Card>
          <Button type="submit" size="lg" block loading={saving} className="lg:ml-auto lg:block lg:w-auto lg:px-10">
            Save profile
          </Button>
        </form>
      </div>

      {/* On phones the sidebar isn't there, so the info pages live here too */}
      <section className="mt-8 overflow-hidden rounded-[24px] bg-surface shadow-card ring-1 ring-line/60 md:hidden">
        {infoNav.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex h-14 items-center gap-3 border-b border-line px-5 font-semibold active:bg-soft">
            <Icon className="size-5 text-muted" /> <span className="flex-1">{label}</span> <ChevronRight className="size-4 text-subtle" />
          </Link>
        ))}
        <button onClick={logout} className="flex h-14 w-full items-center gap-3 px-5 font-semibold text-brand-600 active:bg-soft">
          <LogOut className="size-5" /> Log out
        </button>
      </section>
    </div>
  )
}
