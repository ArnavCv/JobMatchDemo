export function initials(name: string | null | undefined): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts.at(-1)![0] : '')).toUpperCase()
}

export function splitSkills(skills: string | null | undefined): string[] {
  if (!skills) return []
  return skills.split(',').map((s) => s.trim()).filter(Boolean)
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return ''
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const units: [number, string][] = [[60, 'minute'], [3600, 'hour'], [86400, 'day'], [604800, 'week'], [2592000, 'month']]
  let label = ''
  for (const [size, name] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size)
      label = `${n} ${name}${n > 1 ? 's' : ''} ago`
    }
  }
  return label
}

export function firstName(name: string | null | undefined): string {
  return name?.trim().split(/\s+/)[0] ?? ''
}

export const roleLabel = (role: string) => (role === 'recruiter' ? 'Recruiter' : 'Job seeker')

// Stable pastel gradient per string, used for initials avatars and company tiles
const GRADIENTS = [
  'from-brand-400 to-apricot-500',
  'from-violet-400 to-fuchsia-400',
  'from-sky-400 to-indigo-400',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-500',
]
export function gradientFor(seed: string | null | undefined): string {
  let hash = 0
  for (const ch of seed ?? '') hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return GRADIENTS[hash % GRADIENTS.length]
}

// Skills are stored lowercase ("fastapi, aws"); show them the way people write them
const SKILL_NAMES: Record<string, string> = {
  aws: 'AWS', css: 'CSS', sql: 'SQL', html: 'HTML', ios: 'iOS', 'ci/cd': 'CI/CD', fastapi: 'FastAPI',
  postgresql: 'PostgreSQL', typescript: 'TypeScript', javascript: 'JavaScript', pytorch: 'PyTorch',
  'ux research': 'UX research', 'react native': 'React Native', 'machine learning': 'Machine learning',
  kubernetes: 'Kubernetes', github: 'GitHub', node: 'Node.js', 'node.js': 'Node.js', graphql: 'GraphQL',
}
export function prettySkill(skill: string): string {
  const key = skill.trim().toLowerCase()
  return SKILL_NAMES[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}
