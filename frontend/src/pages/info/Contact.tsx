import clsx from 'clsx'
import { motion } from 'motion/react'
import { ChevronDown, CircleCheck, Clock, MessagesSquare } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { Button } from '../../components/ui/Button'
import { Field, Input, Textarea } from '../../components/ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { InfoHero } from './InfoHero'

const TOPICS = [
  { value: 'general', label: 'General' },
  { value: 'support', label: 'Help with my account' },
  { value: 'recruiting', label: 'Hiring on JobMatch' },
  { value: 'privacy', label: 'Privacy & data' },
]

const FAQ = [
  { q: "Why can't I see who the recruiter is?", a: "You apply to the company, not to a person. Recruiters' personal details stay private. When the company likes you back, it's a match and their hiring team gets your email to reach out." },
  { q: 'How is the fit score worked out?', a: "It's the share of the job's required skills that appear in your profile. Keep your skills up to date to see better-ranked roles." },
  { q: 'Can I undo a swipe?', a: 'Not at the moment. Every swipe is final, so take a look at the details (the i button) if you are unsure.' },
  { q: 'How do I remove my voice intro or resume?', a: 'Go to Profile. You can re-record, replace or remove your voice intro, and upload a new resume at any time.' },
]

export default function Contact() {
  const { user } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', topic: 'general', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [open, setOpen] = useState<number | null>(0)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await api.contact({ ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() })
      setSent(res.message)
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <InfoHero eyebrow="Contact us" title="We'd love to hear from you.">
        Questions, feedback or trouble with your account, send us a note.
      </InfoHero>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-[24px] bg-surface p-6 shadow-card ring-1 ring-line/60 sm:p-8">
          {sent ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center py-10 text-center">
              <div className="grid size-16 place-items-center rounded-full bg-like-soft text-like"><CircleCheck className="size-8" /></div>
              <h2 className="mt-4 text-xl font-bold">Message sent</h2>
              <p className="mt-2 max-w-sm text-muted">{sent}</p>
              <Button variant="secondary" className="mt-6" onClick={() => { setSent(null); setForm((f) => ({ ...f, message: '' })) }}>Send another</Button>
            </motion.div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="text-xl font-bold">Send a message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></Field>
                <Field label="Email"><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></Field>
              </div>
              <div>
                <p className="mb-1.5 text-sm font-semibold">What's it about?</p>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t.value} type="button" onClick={() => setForm({ ...form, topic: t.value })}
                      className={clsx('rounded-full px-4 py-2 text-sm font-semibold transition', form.topic === t.value ? 'bg-ink text-white' : 'bg-soft text-muted hover:text-ink')}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <Field label="Message" hint="At least 10 characters.">
                <Textarea required minLength={10} maxLength={2000} rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
              </Field>
              <Button type="submit" size="lg" block loading={sending}>Send message</Button>
            </form>
          )}
        </section>

        <aside className="space-y-4">
          <div className="flex gap-4 rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-500"><Clock className="size-5" /></div>
            <div>
              <h3 className="font-bold">Response time</h3>
              <p className="text-sm text-muted">We reply within 2 business days, usually sooner.</p>
            </div>
          </div>

          <div className="rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60">
            <h3 className="flex items-center gap-2 font-bold"><MessagesSquare className="size-5 text-brand-500" /> Quick answers</h3>
            <div className="mt-3 divide-y divide-line">
              {FAQ.map((item, i) => (
                <div key={item.q}>
                  <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-semibold">
                    {item.q}
                    <ChevronDown className={clsx('size-4 shrink-0 text-subtle transition', open === i && 'rotate-180')} />
                  </button>
                  {open === i && <p className="pb-3 text-sm leading-relaxed text-muted">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
