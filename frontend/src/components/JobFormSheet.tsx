import { ImagePlus } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

import { useToast } from '../context/ToastContext'
import { api, mediaUrl } from '../lib/api'
import { COMPANY_SIZES, EMPLOYMENT_TYPES, SENIORITY, WORK_MODES } from '../lib/options'
import type { Job, JobInput } from '../lib/types'
import { Button } from './ui/Button'
import { Field, FormGroup, Input, Select, Textarea } from './ui/Field'
import { Sheet } from './ui/Sheet'
import { SkillsInput } from './ui/SkillsInput'

const TEXT_FIELDS = [
  'title', 'company', 'location', 'skills', 'description', 'employment_type', 'work_mode', 'seniority',
  'responsibilities', 'benefits', 'company_about', 'company_size', 'industry', 'company_website',
] as const
const NUMBER_FIELDS = ['experience_min', 'experience_max', 'salary_min', 'salary_max', 'openings'] as const
const COMPANY_FIELDS = ['company', 'company_about', 'company_size', 'industry', 'company_website'] as const

type Form = Record<(typeof TEXT_FIELDS)[number] | (typeof NUMBER_FIELDS)[number], string>
const blank = Object.fromEntries([...TEXT_FIELDS, ...NUMBER_FIELDS].map((k) => [k, ''])) as Form

function fromJob(job: Job, keys: readonly (keyof Form)[] = [...TEXT_FIELDS, ...NUMBER_FIELDS]): Partial<Form> {
  return Object.fromEntries(keys.map((k) => [k, job[k] == null ? '' : String(job[k])]))
}

function ImagePick({ label, current, file, onPick, wide }: { label: string; current?: string | null; file: File | null; onPick: (f: File) => void; wide?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const preview = file ? URL.createObjectURL(file) : mediaUrl(current)
  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      className={`relative grid place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-soft text-xs font-semibold text-muted hover:border-brand-300 hover:text-brand-600 ${wide ? 'h-24 flex-1' : 'size-24 shrink-0'}`}
    >
      {preview
        ? <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
        : <span className="flex flex-col items-center gap-1"><ImagePlus className="size-5" />{label}</span>}
      <input ref={input} type="file" accept="image/jpeg,image/png" className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) onPick(f) }} />
    </button>
  )
}

/** Create a job, or edit one when `job` is given. New jobs start with the company details of `template` (your latest job). */
export function JobFormSheet({ open, job, template, onClose, onSaved }: {
  open: boolean
  job: Job | null
  template?: Job
  onClose: () => void
  onSaved: (job: Job) => void
}) {
  const toast = useToast()
  const [form, setForm] = useState<Form>(blank)
  const [logo, setLogo] = useState<File | null>(null)
  const [cover, setCover] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setLogo(null)
    setCover(null)
    setForm(job ? { ...blank, ...fromJob(job) } : { ...blank, ...(template ? fromJob(template, COMPANY_FIELDS) : {}) })
  }, [open, job, template])

  const set = (key: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      ...Object.fromEntries(TEXT_FIELDS.map((k) => [k, form[k].trim() || null])),
      ...Object.fromEntries(NUMBER_FIELDS.map((k) => [k, form[k] === '' ? null : Number(form[k])])),
      title: form.title.trim(),
      description: form.description.trim(),
    } as JobInput
    try {
      let saved = job ? await api.updateJob(job.id, body) : await api.createJob(body)
      if (logo) saved = await api.uploadJobLogo(saved.id, logo)
      if (cover) saved = await api.uploadJobCover(saved.id, cover)
      toast(job ? 'Job updated' : 'Job posted. Candidates can see it now.')
      onSaved(saved)
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setSaving(false)
    }
  }

  // New posts reuse the latest job's images unless you pick new ones
  const currentLogo = job?.logo_url ?? template?.logo_url
  const currentCover = job?.cover_image_url ?? template?.cover_image_url

  return (
    <Sheet open={open} onClose={onClose} title={job ? 'Edit job' : 'Post a job'}>
      <form onSubmit={submit} className="space-y-7">
        <FormGroup title="The role">
          <Field label="Job title">
            <Input required value={form.title} onChange={set('title')} placeholder="e.g. Backend Engineer" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Location">
              <Input value={form.location} onChange={set('location')} placeholder="City" />
            </Field>
            <Field label="Work mode">
              <Select value={form.work_mode} onChange={set('work_mode')} options={WORK_MODES} />
            </Field>
            <Field label="Employment type">
              <Select value={form.employment_type} onChange={set('employment_type')} options={EMPLOYMENT_TYPES} />
            </Field>
            <Field label="Seniority">
              <Select value={form.seniority} onChange={set('seniority')} options={SENIORITY} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Exp. from (yrs)"><Input type="number" min={0} max={50} value={form.experience_min} onChange={set('experience_min')} placeholder="2" /></Field>
            <Field label="Exp. to (yrs)"><Input type="number" min={0} max={50} value={form.experience_max} onChange={set('experience_max')} placeholder="5" /></Field>
            <Field label="Pay from (LPA)"><Input type="number" min={0} value={form.salary_min} onChange={set('salary_min')} placeholder="18" /></Field>
            <Field label="Pay to (LPA)"><Input type="number" min={0} value={form.salary_max} onChange={set('salary_max')} placeholder="30" /></Field>
          </div>
          <Field label="Openings" optional>
            <Input type="number" min={1} value={form.openings} onChange={set('openings')} placeholder="1" className="sm:w-40" />
          </Field>
          <Field label="Skills you need" hint="Candidates are scored on how many of these they have.">
            <SkillsInput value={form.skills} onChange={(v) => setForm((f) => ({ ...f, skills: v }))} placeholder="e.g. python, sql" />
          </Field>
          <Field label="Description">
            <Textarea required rows={4} value={form.description} onChange={set('description')} placeholder="What the role is about and what the person will own." />
          </Field>
          <Field label="What they'll do" optional hint="One per line.">
            <Textarea rows={4} value={form.responsibilities} onChange={set('responsibilities')} placeholder={'Design and build APIs\nOwn services in production'} />
          </Field>
          <Field label="Benefits" optional hint="One per line.">
            <Textarea rows={3} value={form.benefits} onChange={set('benefits')} placeholder={'Health cover for family\nLearning budget'} />
          </Field>
        </FormGroup>

        <FormGroup title="The company">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name">
              <Input value={form.company} onChange={set('company')} placeholder="Company name" />
            </Field>
            <Field label="Industry" optional>
              <Input value={form.industry} onChange={set('industry')} placeholder="e.g. Financial services" />
            </Field>
            <Field label="Company size" optional>
              <Select value={form.company_size} onChange={set('company_size')} options={COMPANY_SIZES} />
            </Field>
            <Field label="Website" optional>
              <Input type="url" value={form.company_website} onChange={set('company_website')} placeholder="https://" />
            </Field>
          </div>
          <Field label="About the company" optional>
            <Textarea rows={3} value={form.company_about} onChange={set('company_about')} placeholder="What you do, how big you are, what makes it a good place to work." />
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-semibold">Logo and banner <span className="text-xs font-medium text-subtle">JPG or PNG</span></p>
            <div className="flex gap-3">
              <ImagePick label="Logo" current={currentLogo} file={logo} onPick={setLogo} />
              <ImagePick label="Banner" current={currentCover} file={cover} onPick={setCover} wide />
            </div>
          </div>
        </FormGroup>

        <Button type="submit" size="lg" block loading={saving}>{job ? 'Save changes' : 'Post job'}</Button>
      </form>
    </Sheet>
  )
}
