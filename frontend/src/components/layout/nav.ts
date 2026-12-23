import {
  BriefcaseBusiness, FileText, Handshake, Inbox, Info, Layers, LayoutDashboard, Mail, UserRound, UsersRound, type LucideIcon,
} from 'lucide-react'

import type { Role } from '../../lib/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  badge?: 'matches' | 'messages'
  end?: boolean
}

export function mainNav(role: Role): NavItem[] {
  if (role === 'admin') {
    return [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/users', label: 'Users', icon: UsersRound },
      { to: '/admin/jobs', label: 'Jobs', icon: BriefcaseBusiness },
      { to: '/admin/messages', label: 'Messages', icon: Inbox, badge: 'messages' },
    ]
  }
  return [
    { to: '/discover', label: role === 'recruiter' ? 'Review' : 'Discover', icon: Layers },
    ...(role === 'recruiter' ? [{ to: '/jobs', label: 'My jobs', icon: BriefcaseBusiness }] : []),
    { to: '/matches', label: 'Matches', icon: Handshake, badge: 'matches' as const },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ]
}

export const infoNav: NavItem[] = [
  { to: '/about', label: 'About us', icon: Info },
  { to: '/terms', label: 'Terms & policies', icon: FileText },
  { to: '/contact', label: 'Contact us', icon: Mail },
]
