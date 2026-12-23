export type Role = 'job_seeker' | 'recruiter' | 'admin'
export type SignupRole = Exclude<Role, 'admin'>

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
  years_experience: number | null
  work_history: string | null
  education: string | null
  certifications: string | null
  languages: string | null
  work_mode: string | null
  availability: string | null
  linkedin_url: string | null
  portfolio_url: string | null
  created_at: string | null
  profile_picture_url: string | null
  resume_url: string | null
  voice_note_url: string | null
  cover_image_url: string | null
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
  years_experience?: number | null
  work_history?: string | null
  education?: string | null
  certifications?: string | null
  languages?: string | null
  work_mode?: string | null
  availability?: string | null
  linkedin_url?: string | null
  portfolio_url?: string | null
}

/** recruiter_id and recruiter are null for job seekers: they only ever see the company. */
export interface Job {
  id: number
  recruiter_id: number | null
  title: string
  description: string
  company: string | null
  location: string | null
  skills: string | null
  employment_type: string | null
  work_mode: string | null
  seniority: string | null
  experience_min: number | null
  experience_max: number | null
  salary_min: number | null
  salary_max: number | null
  openings: number | null
  responsibilities: string | null
  benefits: string | null
  company_about: string | null
  company_size: string | null
  industry: string | null
  company_website: string | null
  logo_url: string | null
  cover_image_url: string | null
  created_at: string | null
  recruiter: UserPublic | null
}

export interface JobInput {
  title: string
  description: string
  company?: string | null
  location?: string | null
  skills?: string | null
  employment_type?: string | null
  work_mode?: string | null
  seniority?: string | null
  experience_min?: number | null
  experience_max?: number | null
  salary_min?: number | null
  salary_max?: number | null
  openings?: number | null
  responsibilities?: string | null
  benefits?: string | null
  company_about?: string | null
  company_size?: string | null
  industry?: string | null
  company_website?: string | null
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
  /** null for job seekers */
  recruiter: User | null
  match_score: number
}

// ---------- Admin ----------

export interface DayActivity {
  day: string
  signups: number
  swipes: number
  matches: number
}

export interface AdminStats {
  seekers: number
  recruiters: number
  new_users_7d: number
  complete_profiles: number
  voice_intros: number
  resumes: number
  jobs: number
  seeker_likes: number
  seeker_passes: number
  recruiter_likes: number
  recruiter_passes: number
  pending_reviews: number
  matches: number
  unmatched: number
  new_matches_7d: number
  like_rate: number
  match_rate: number
  open_messages: number
  activity: DayActivity[]
  top_jobs: { id: number; title: string; company: string | null; likes: number; matches: number }[]
}

export interface AdminUser {
  id: number
  name: string
  email: string
  role: SignupRole
  created_at: string | null
  headline: string | null
  location: string | null
  picture_url: string | null
  profile_complete: boolean
  has_voice: boolean
  has_resume: boolean
  swipes: number
  jobs: number
  matches: number
}

export interface AdminJob {
  id: number
  title: string
  company: string | null
  location: string | null
  logo_url: string | null
  created_at: string | null
  recruiter_name: string
  recruiter_email: string
  likes: number
  passes: number
  pending: number
  matches: number
}

export interface AdminMatch {
  id: number
  status: 'matched' | 'unmatched'
  created_at: string | null
  candidate_name: string
  recruiter_name: string
  job_title: string
  company: string | null
}

export interface AdminMessage {
  id: number
  name: string
  email: string
  topic: string
  message: string
  resolved: boolean
  user_id: number | null
  created_at: string | null
}
