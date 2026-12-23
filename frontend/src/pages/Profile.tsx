import clsx from 'clsx'
import { Camera, ChevronRight, Eye, FileText, ImagePlus, LogOut, Sparkles, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { CandidateDetails } from '../components/cards/CandidateDetails'
import { Cover } from '../components/cards/parts'
import { infoNav } from '../components/layout/nav'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Field, FormGroup, Input, Select, Textarea } from '../components/ui/Field'
import { Sheet } from '../components/ui/Sheet'
import { SkillsInput } from '../components/ui/SkillsInput'
import { VoiceRecorder } from '../components/voice/VoiceRecorder'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api, mediaUrl } from '../lib/api'
import { roleLabel } from '../lib/format'
import { AVAILABILITY, SEEKER_WORK_MODES } from '../lib/options'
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

const FIELDS = [
  'headline', 'location', 'skills', 'experience', 'years_experience', 'work_history', 'education',
  'certifications', 'languages', 'work_mode', 'availability', 'linkedin_url', 'portfolio_url',
] as const
const empty = Object.fromEntries(FIELDS.map((k) => [k, ''])) as Record<(typeof FIELDS)[number], string>

export default function Profile() {
  const { user, profile, setProfile, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const onboarding = (location.state as { onboarding?: boolean } | null)?.onboarding

  const isSeeker = user?.role === 'job_seeker'
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<'picture' | 'resume' | 'cover' | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const pictureInput = useRef<HTMLInputElement>(null)
  const coverInput = useRef<HTMLInputElement>(null)
  const resumeInput = useRef<HTMLInputElement>(null)

  // Fill the form when the profile first loads (not after every upload, which would wipe unsaved edits)
  useEffect(() => {
    setForm(Object.fromEntries(FIELDS.map((k) => [k, profile?.[k] == null ? '' : String(profile[k])])) as typeof empty)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id])

  if (!user) return null

  const required = isSeeker ? (['headline', 'skills', 'experience'] as const) : (['headline'] as const)
  const done = required.filter((f) => form[f].trim()).length
  const wasComplete = !!profile?.is_complete

  const set = (key: keyof typeof empty) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  /** Uploads need a profile row; create an empty one first if this is a brand new account. */
  const ensureProfile = async (): Promise<void> => {
    if (!profile) setProfile(await api.createProfile({}))
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body: ProfileInput = {
      ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || null])),
      years_experience: form.years_experience === '' ? null : Number(form.years_experience),
    }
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

  const upload = (kind: 'picture' | 'resume' | 'cover') => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(kind)
    try {
      await ensureProfile()
      const updated: MyProfile = kind === 'picture' ? await api.uploadPicture(file)
        : kind === 'cover' ? await api.uploadCover(file) : await api.uploadResume(file)
      setProfile(updated)
      toast(kind === 'picture' ? 'Photo updated' : kind === 'cover' ? 'Banner updated' : 'Resume uploaded')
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
          <section className="order-1 flex flex-col items-center overflow-hidden rounded-[24px] bg-surface px-6 pb-6 text-center shadow-card ring-1 ring-line/60">
            <Cover src={profile?.cover_image_url} seed={user.name} className="-mx-6 h-28 self-stretch">
              <button
                onClick={() => coverInput.current?.click()}
                disabled={uploading === 'cover'}
                className="absolute top-3 right-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-black/45 px-3 text-xs font-semibold text-white backdrop-blur hover:bg-black/60 disabled:opacity-60"
              >
                <ImagePlus className="size-3.5" /> {profile?.cover_image_url ? 'Change banner' : 'Add banner'}
              </button>
              <input ref={coverInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={upload('cover')} />
            </Cover>
            <div className="relative -mt-14 rounded-full ring-4 ring-surface">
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
            {isSeeker && profile && (
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setPreviewing(true)}>
                <Eye className="size-4" /> See what recruiters see
              </Button>
            )}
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
              <Field label={isSeeker ? 'About' : 'About you and the team'} optional={!isSeeker} hint={isSeeker ? 'A short summary. Shown on your card.' : undefined}>
                <Textarea
                  value={form.experience} onChange={set('experience')} rows={4}
                  placeholder={isSeeker ? 'What you do, what you are good at, what you are looking for.' : 'What it is like to work with you.'}
                />
              </Field>
            </div>
          </Card>

          {isSeeker && (
            <Card title="Career" subtitle="The details recruiters look for. All optional, all shown on your expanded card.">
              <div className="space-y-7">
                <FormGroup title="Preferences">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Years of experience">
                      <Input type="number" min={0} max={60} value={form.years_experience} onChange={set('years_experience')} placeholder="3" />
                    </Field>
                    <Field label="Work mode">
                      <Select value={form.work_mode} onChange={set('work_mode')} options={SEEKER_WORK_MODES} />
                    </Field>
                    <Field label="Availability">
                      <Select value={form.availability} onChange={set('availability')} options={AVAILABILITY} />
                    </Field>
                  </div>
                </FormGroup>
                <FormGroup title="Experience and education">
                  <Field label="Work history" hint={<>One role per line: <b>Title | Company | 2021 - Present | What you did</b></>}>
                    <Textarea rows={4} value={form.work_history} onChange={set('work_history')} placeholder={'Backend Engineer | Quikship | 2023 - Present | Tracking APIs\nSoftware Engineer | Payfirst | 2021 - 2023 | Settlements service'} />
                  </Field>
                  <Field label="Education" hint={<>One per line: <b>Degree | School | 2017 - 2021</b></>}>
                    <Textarea rows={2} value={form.education} onChange={set('education')} placeholder="B.Tech, Computer Science | RV College of Engineering | 2017 - 2021" />
                  </Field>
                  <Field label="Licenses & certifications" hint="One per line.">
                    <Textarea rows={2} value={form.certifications} onChange={set('certifications')} placeholder="AWS Certified Developer - Associate" />
                  </Field>
                  <Field label="Languages">
                    <Input value={form.languages} onChange={set('languages')} placeholder="English, Hindi" />
                  </Field>
                </FormGroup>
                <FormGroup title="Links">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Portfolio or website">
                      <Input type="url" value={form.portfolio_url} onChange={set('portfolio_url')} placeholder="https://" />
                    </Field>
                    <Field label="LinkedIn">
                      <Input type="url" value={form.linkedin_url} onChange={set('linkedin_url')} placeholder="https://linkedin.com/in/..." />
                    </Field>
                  </div>
                </FormGroup>
              </div>
            </Card>
          )}
          <Button type="submit" size="lg" block loading={saving} className="lg:ml-auto lg:block lg:w-auto lg:px-10">
            Save profile
          </Button>
        </form>
      </div>

      <Sheet open={previewing} onClose={() => setPreviewing(false)} title="How recruiters see you">
        <div className="-mx-6 -mt-2 overflow-hidden">
          <CandidateDetails name={user.name} profile={profile} withCover />
        </div>
      </Sheet>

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
