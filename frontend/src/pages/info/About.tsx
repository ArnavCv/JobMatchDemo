import clsx from 'clsx'
import { ArrowLeftRight, BriefcaseBusiness, Handshake, Layers, Lock, Search, Sparkles, Target, UserRoundPen } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import { InfoHero } from './InfoHero'

const STEPS = {
  seeker: [
    { icon: UserRoundPen, title: 'Build your profile', text: 'Add a headline, your skills and experience. A resume and a short voice intro are optional but help you stand out.' },
    { icon: Layers, title: 'Swipe on roles', text: 'Jobs are ranked by how well your skills fit. Swipe right on the ones you would actually take, left on the rest.' },
    { icon: Handshake, title: 'Match and talk', text: "When the company likes you back, it's a match. They get your contact details and reach out to set up a conversation." },
  ],
  recruiter: [
    { icon: BriefcaseBusiness, title: 'Post your roles', text: 'Describe the job and the skills it needs. It goes straight into the feeds of the people it fits best.' },
    { icon: Search, title: 'Review interested people', text: 'You only see candidates who already liked the job, ranked by skill fit. No cold outreach, no endless inbox.' },
    { icon: Handshake, title: 'Match and reach out', text: 'Swipe right to match. Contact details are shared both ways so you can set up a first conversation.' },
  ],
}

const VALUES = [
  { icon: ArrowLeftRight, title: 'Interest goes both ways', text: 'Nobody gets contacted unless they said yes first. Every conversation starts with mutual interest.' },
  { icon: Lock, title: 'Private by default', text: 'Your email stays hidden until you match, and recruiters only see you after you show interest. Job seekers deal with the company, and the personal details of recruiters are never shown.' },
  { icon: Target, title: 'Skills over keywords', text: 'Ranking is based on the skills a role needs and the skills you have, shown openly as a fit score.' },
  { icon: Sparkles, title: 'Respect for time', text: 'A swipe takes a second. Short profiles and clear signals beat long forms and unanswered applications.' },
]

export default function About() {
  const { user } = useAuth()
  const [side, setSide] = useState<'seeker' | 'recruiter'>(user?.role === 'recruiter' ? 'recruiter' : 'seeker')

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-6 md:px-8 md:py-10">
      <InfoHero eyebrow="About us" title="Hiring should feel mutual.">
        JobMatch is a two-sided hiring platform. Job seekers and recruiters both swipe, and a connection only happens
        when the interest is real on both sides.
      </InfoHero>

      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">How it works</h2>
            <p className="text-muted">Three steps, whichever side of the table you're on.</p>
          </div>
          <div className="inline-flex self-start rounded-full bg-soft p-1">
            {(['seeker', 'recruiter'] as const).map((s) => (
              <button
                key={s} onClick={() => setSide(s)}
                className={clsx('rounded-full px-4 py-2 text-sm font-semibold transition', side === s ? 'bg-surface text-ink shadow-sm' : 'text-muted')}
              >
                {s === 'seeker' ? 'For job seekers' : 'For recruiters'}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS[side].map(({ icon: Icon, title, text }, i) => (
            <article key={title} className="relative rounded-[24px] bg-surface p-6 shadow-card ring-1 ring-line/60">
              <span className="absolute top-5 right-6 text-5xl font-black text-soft">{i + 1}</span>
              <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-500"><Icon className="size-6" /></div>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">What we believe</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="flex gap-4 rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line/60">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white"><Icon className="size-5" /></div>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-center rounded-[28px] bg-surface px-6 py-10 text-center shadow-card ring-1 ring-line/60">
        <h2 className="text-2xl font-bold">Ready when you are</h2>
        <p className="mt-2 max-w-md text-muted">Set up a profile in a couple of minutes and start swiping.</p>
        <Link to={user ? '/discover' : '/register'} className="mt-6 inline-flex h-12 items-center rounded-full bg-brand-gradient px-8 font-semibold text-white shadow-brand">
          {user ? (user.role === 'recruiter' ? 'Review candidates' : 'Start swiping') : 'Create your account'}
        </Link>
        <Link to="/contact" className="mt-4 text-sm font-semibold text-muted hover:text-ink">Questions? Contact us</Link>
      </section>
    </div>
  )
}
