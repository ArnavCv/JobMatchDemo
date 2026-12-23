import { X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

import { prettySkill, splitSkills } from '../../lib/format'

/** Type a skill and press Enter or comma. Stored as a lowercase, comma separated string. */
export function SkillsInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('')
  const skills = splitSkills(value)

  const commit = (raw: string) => {
    const next = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    if (!next.length) return
    const merged = [...skills.map((s) => s.toLowerCase())]
    for (const s of next) if (!merged.includes(s)) merged.push(s)
    onChange(merged.join(', '))
    setDraft('')
  }

  const remove = (skill: string) => onChange(skills.filter((s) => s !== skill).join(', '))

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commit(draft)
    } else if (e.key === 'Backspace' && !draft && skills.length) {
      remove(skills.at(-1)!)
    }
  }

  return (
    <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface p-2 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
      {skills.map((skill) => (
        <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pr-1.5 pl-3 text-xs font-semibold text-brand-700">
          {prettySkill(skill)}
          <button type="button" onClick={() => remove(skill)} className="grid size-4 place-items-center rounded-full hover:bg-brand-100" aria-label={`Remove ${skill}`}>
            <X className="size-3" strokeWidth={3} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => (e.target.value.endsWith(',') ? commit(e.target.value) : setDraft(e.target.value))}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        placeholder={skills.length ? 'Add another' : placeholder}
        enterKeyHint="done"
        className="h-8 min-w-28 flex-1 bg-transparent px-2 text-[15px] outline-none placeholder:text-subtle"
      />
    </div>
  )
}
