import { useEffect, useState, type FormEvent } from 'react'

import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import type { Job } from '../lib/types'
import { Button } from './ui/Button'
import { Field, Input, Textarea } from './ui/Field'
import { Sheet } from './ui/Sheet'
import { SkillsInput } from './ui/SkillsInput'

const blank = { title: '', company: '', location: '', skills: '', description: '' }

/** Create a job, or edit one when `job` is given. */
export function JobFormSheet({ open, job, defaultCompany, onClose, onSaved }: {
  open: boolean
  job: Job | null
  defaultCompany?: string
  onClose: () => void
  onSaved: (job: Job) => void
}) {
  const toast = useToast()
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(job
      ? { title: job.title, company: job.company ?? '', location: job.location ?? '', skills: job.skills ?? '', description: job.description }
      : { ...blank, company: defaultCompany ?? '' })
  }, [open, job, defaultCompany])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      company: form.company.trim() || null,
      location: form.location.trim() || null,
      skills: form.skills.trim() || null,
    }
    try {
      const saved = job ? await api.updateJob(job.id, body) : await api.createJob(body)
      toast(job ? 'Job updated' : 'Job posted. Candidates can see it now.')
      onSaved(saved)
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={job ? 'Edit job' : 'Post a job'}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Job title">
          <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Backend Engineer" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company">
            <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" />
          </Field>
          <Field label="Location">
            <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Hybrid or Remote" />
          </Field>
        </div>
        <Field label="Skills you need" hint="Candidates are scored on how many of these they have.">
          <SkillsInput value={form.skills} onChange={(v) => setForm({ ...form, skills: v })} placeholder="e.g. python, sql" />
        </Field>
        <Field label="Description">
          <Textarea required rows={6} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What the role is about and what the person will own." />
        </Field>
        <Button type="submit" size="lg" block loading={saving}>{job ? 'Save changes' : 'Post job'}</Button>
      </form>
    </Sheet>
  )
}
