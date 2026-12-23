import { BriefcaseBusiness, FileText, Info, Layers, Mail, MessageCircleHeart, UserRound, type LucideIcon } from 'lucide-react'

import type { Role } from '../../lib/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  badge?: 'matches'
}

export function mainNav(role: Role): NavItem[] {
  return [
    { to: '/discover', label: role === 'recruiter' ? 'Review' : 'Discover', icon: Layers },
    ...(role === 'recruiter' ? [{ to: '/jobs', label: 'My jobs', icon: BriefcaseBusiness }] : []),
    { to: '/matches', label: 'Matches', icon: MessageCircleHeart, badge: 'matches' as const },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ]
}

export const infoNav: NavItem[] = [
  { to: '/about', label: 'About us', icon: Info },
  { to: '/terms', label: 'Terms & policies', icon: FileText },
  { to: '/contact', label: 'Contact us', icon: Mail },
]
