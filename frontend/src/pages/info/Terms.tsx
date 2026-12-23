import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { InfoHero } from './InfoHero'

interface Section { id: string; title: string; body: { heading: string; text: string }[] }

const SECTIONS: Section[] = [
  {
    id: 'terms',
    title: 'Terms of Service',
    body: [
      { heading: 'Using JobMatch', text: 'You must be at least 18 years old and legally able to work or hire in your region to use JobMatch. One person, one account. Keep your login details private; you are responsible for activity on your account.' },
      { heading: 'Your profile and content', text: 'You own what you upload: your profile text, photo, resume and voice intro. You give JobMatch permission to store it and show it to other users as described in the Privacy Policy, only for the purpose of running the service.' },
      { heading: 'Accurate information', text: 'Profiles and job posts must be truthful. Do not impersonate others, misrepresent a role, or post jobs that do not exist.' },
      { heading: 'Swipes and matches', text: 'A swipe cannot be undone. A match is created only when both sides like each other, and either side can unmatch at any time. A match is an introduction, not an offer of employment.' },
      { heading: 'Ending your account', text: 'You can stop using JobMatch whenever you like. We may suspend accounts that break these terms or the Community Guidelines.' },
      { heading: 'Changes', text: 'We may update these terms as the product evolves. If a change is significant, we will tell you in the app before it takes effect.' },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    body: [
      { heading: 'What we collect', text: 'Account details (name, email, password stored as a secure hash), your profile, any files you upload, and your activity on the platform: which jobs or candidates you swiped on and your matches.' },
      { heading: 'Who sees what', text: 'Job seekers are only shown to recruiters whose job they liked. Recruiters see your name, profile, resume and voice intro at that point, but never your email. After a mutual match the recruiter can see your email to reach out. Job seekers see the company and the job, never the personal details of the recruiter behind it.' },
      { heading: 'How it is used', text: 'To run matching, rank jobs and candidates by skill fit, and show you relevant matches. We do not sell your data or use it for advertising.' },
      { heading: 'Your choices', text: 'You can edit your profile, replace or remove your voice intro and resume, and unmatch at any time. To delete your account and data, contact us.' },
      { heading: 'Storage', text: 'Your session is kept in your browser so you stay logged in. Uploaded files are stored on our servers and only linked from profiles that are allowed to see them.' },
    ],
  },
  {
    id: 'guidelines',
    title: 'Community Guidelines',
    body: [
      { heading: 'Be genuine', text: 'Use your real name and an honest description of your experience or the role you are hiring for.' },
      { heading: 'Be respectful', text: 'Treat every match as a professional contact. Harassment, abusive language or spam leads to removal.' },
      { heading: 'Hire fairly', text: 'Decisions must not be based on race, religion, gender, sexual orientation, age, disability or any other protected characteristic.' },
      { heading: 'Keep it relevant', text: 'JobMatch is for hiring. Do not use matches to sell products, recruit for unrelated schemes or collect contact details in bulk.' },
    ],
  },
]

export default function Terms() {
  const [active, setActive] = useState('terms')

  // Highlight the section in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [])

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <InfoHero eyebrow="Terms & policies" title="The ground rules, in plain language.">
        Last updated December 2026.
      </InfoHero>

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-2 md:sticky md:top-24 md:mx-0 md:flex-col md:self-start md:bg-transparent md:p-0">
          {SECTIONS.map((s) => (
            <button
              key={s.id} onClick={() => jump(s.id)}
              className={clsx(
                'shrink-0 rounded-full px-4 py-2 text-left text-sm font-semibold whitespace-nowrap transition md:rounded-2xl',
                active === s.id ? 'bg-brand-50 text-brand-600' : 'text-muted hover:text-ink',
              )}
            >
              {s.title}
            </button>
          ))}
        </nav>

        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-20 rounded-[24px] bg-surface p-6 shadow-card ring-1 ring-line/60 sm:p-8">
              <h2 className="text-2xl font-bold">{section.title}</h2>
              <div className="mt-5 space-y-5">
                {section.body.map((item, i) => (
                  <div key={item.heading}>
                    <h3 className="font-bold"><span className="mr-2 text-brand-500">{i + 1}.</span>{item.heading}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
          <p className="text-center text-sm text-muted">
            Questions about any of this? <Link to="/contact" className="font-semibold text-brand-600">Get in touch</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}
