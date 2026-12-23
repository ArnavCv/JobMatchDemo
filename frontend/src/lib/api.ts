import type {
  AdminJob, AdminMatch, AdminMessage, AdminStats, AdminUser, CandidateCard, Job, JobCard, JobInput, JobWithStats, Match, MyProfile, ProfileInput, SignupRole, SwipeResult, User,
} from './types'

// In dev, Vite proxies /api to FastAPI (see vite.config.ts). Set VITE_API_URL to call the API directly instead.
const API_URL = import.meta.env.VITE_API_URL ?? '/api'
const TOKEN_KEY = 'jobmatch.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

function readDetail(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    // FastAPI validation errors: [{ loc, msg }]
    if (Array.isArray(detail) && detail[0]?.msg) {
      const field = detail[0].loc?.at(-1)
      return field ? `${field}: ${detail[0].msg}` : detail[0].msg
    }
  }
  return fallback
}

type Body = { json?: unknown; form?: FormData; urlencoded?: Record<string, string> }

async function request<T>(method: string, path: string, body: Body = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload: BodyInit | undefined
  if (body.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body.json)
  } else if (body.form) {
    payload = body.form
  } else if (body.urlencoded) {
    payload = new URLSearchParams(body.urlencoded)
  }

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
  }

  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.()
    throw new ApiError(res.status, readDetail(data, `Something went wrong (${res.status})`))
  }
  return data as T
}

const get = <T>(path: string) => request<T>('GET', path)

function fileForm(file: Blob, filename?: string) {
  const form = new FormData()
  form.append('file', file, filename)
  return form
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ access_token: string }>('POST', '/auth/login', { urlencoded: { username: email, password } }),
  register: (data: { name: string; email: string; password: string; role: SignupRole }) =>
    request<User>('POST', '/auth/register', { json: data }),
  me: () => get<User>('/users/me'),

  // Profiles
  myProfile: () => get<MyProfile>('/profiles/me'),
  createProfile: (data: ProfileInput) => request<MyProfile>('POST', '/profiles/', { json: data }),
  updateProfile: (data: ProfileInput) => request<MyProfile>('PUT', '/profiles/me', { json: data }),
  uploadPicture: (file: File) => request<MyProfile>('POST', '/profiles/me/picture', { form: fileForm(file) }),
  uploadCover: (file: File) => request<MyProfile>('POST', '/profiles/me/cover', { form: fileForm(file) }),
  uploadResume: (file: File) => request<MyProfile>('POST', '/profiles/me/resume', { form: fileForm(file) }),
  uploadVoiceNote: (file: Blob, filename: string) =>
    request<MyProfile>('POST', '/profiles/me/voice-note', { form: fileForm(file, filename) }),
  deleteVoiceNote: () => request<MyProfile>('DELETE', '/profiles/me/voice-note'),

  // Jobs
  jobFeed: (limit = 10) => get<JobCard[]>(`/jobs/?limit=${limit}`),
  myJobs: () => get<JobWithStats[]>('/jobs/mine'),
  job: (id: number) => get<Job>(`/jobs/${id}`),
  createJob: (data: JobInput) => request<Job>('POST', '/jobs/', { json: data }),
  updateJob: (id: number, data: JobInput) => request<Job>('PUT', `/jobs/${id}`, { json: data }),
  deleteJob: (id: number) => request<void>('DELETE', `/jobs/${id}`),
  uploadJobLogo: (id: number, file: File) => request<Job>('POST', `/jobs/${id}/logo`, { form: fileForm(file) }),
  uploadJobCover: (id: number, file: File) => request<Job>('POST', `/jobs/${id}/cover`, { form: fileForm(file) }),
  candidates: (jobId: number, show: 'pending' | 'all' = 'pending') =>
    get<CandidateCard[]>(`/jobs/${jobId}/candidates?show=${show}`),

  // Swipes
  swipeJob: (jobId: number, like: boolean) =>
    request<SwipeResult>('POST', '/swipes/', { json: { job_id: jobId, action: like } }),
  swipeCandidate: (jobId: number, candidateId: number, like: boolean) =>
    request<SwipeResult>('POST', '/swipes/candidates', { json: { job_id: jobId, candidate_id: candidateId, action: like } }),

  // Matches
  matches: (markSeen = true) => get<Match[]>(`/matches/?mark_seen=${markSeen}`),
  match: (id: number) => get<Match>(`/matches/${id}`),
  newMatchCount: () => get<{ new_matches: number }>('/matches/new-count'),
  unmatch: (id: number) => request<Match>('POST', `/matches/${id}/unmatch`),

  // Contact
  contact: (data: { name: string; email: string; topic: string; message: string }) =>
    request<{ id: number; message: string }>('POST', '/contact/', { json: data }),

  // Admin
  admin: {
    stats: () => get<AdminStats>('/admin/stats'),
    users: (params: { role?: string; q?: string } = {}) => {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString()
      return get<AdminUser[]>(`/admin/users${qs ? `?${qs}` : ''}`)
    },
    deleteUser: (id: number) => request<void>('DELETE', `/admin/users/${id}`),
    jobs: () => get<AdminJob[]>('/admin/jobs'),
    deleteJob: (id: number) => request<void>('DELETE', `/admin/jobs/${id}`),
    matches: (limit = 50) => get<AdminMatch[]>(`/admin/matches?limit=${limit}`),
    messages: () => get<AdminMessage[]>('/admin/messages'),
    resolveMessage: (id: number, resolved: boolean) =>
      request<AdminMessage>('PATCH', `/admin/messages/${id}`, { json: { resolved } }),
    deleteMessage: (id: number) => request<void>('DELETE', `/admin/messages/${id}`),
  },
}

/** Upload URLs come back as "/static/..."; served through the same proxy. */
export function mediaUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined
  if (/^https?:/.test(path)) return path
  const origin = import.meta.env.VITE_API_URL ? new URL(import.meta.env.VITE_API_URL, location.href).origin : ''
  return `${origin}${path}`
}
