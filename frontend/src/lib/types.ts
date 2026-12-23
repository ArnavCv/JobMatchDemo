export type Role = 'job_seeker' | 'recruiter'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  created_at: string | null
}

export interface UserPublic {
  id: number
  name: string
  role: Role
}

export interface Profile {
  id: number
  user_id: number
  headline: string | null
  location: string | null
  skills: string | null
  experience: string | null
  profile_picture_path: string | null
  resume_path: string | null
  voice_note_path: string | null
  created_at: string | null
  profile_picture_url: string | null
  resume_url: string | null
  voice_note_url: string | null
}

export interface MyProfile extends Profile {
  is_complete: boolean
  missing_fields: string[]
}

export interface ProfileInput {
  headline?: string | null
  location?: string | null
  skills?: string | null
  experience?: string | null
}

export interface Job {
  id: number
  recruiter_id: number
  title: string
  description: string
  company: string | null
  location: string | null
  skills: string | null
  created_at: string | null
  recruiter: UserPublic
}

export interface JobInput {
  title: string
  description: string
  company?: string | null
  location?: string | null
  skills?: string | null
}

export interface JobCard extends Job {
  match_score: number
  matched_skills: string[]
}

export interface JobWithStats extends Job {
  likes: number
  pending_review: number
  matches: number
}

export interface SwipeResult {
  swipe: { id: number; job_id: number; action: boolean; created_at: string | null }
  is_match: boolean
  match_id: number | null
  message: string
}

export interface CandidateCard {
  user: UserPublic
  profile: Profile | null
  match_score: number
  matched_skills: string[]
  liked_at: string | null
  recruiter_decision: boolean | null
}

export interface Match {
  id: number
  status: 'matched' | 'unmatched'
  is_new: boolean
  created_at: string | null
  job: Job
  candidate: User
  candidate_profile: Profile | null
  recruiter: User
  match_score: number
}
