from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class DayActivity(BaseModel):
    day: date
    signups: int
    swipes: int
    matches: int


class TopJob(BaseModel):
    id: int
    title: str
    company: str | None
    likes: int
    matches: int


class AdminStats(BaseModel):
    seekers: int
    recruiters: int
    new_users_7d: int
    complete_profiles: int
    voice_intros: int
    resumes: int

    jobs: int
    seeker_likes: int
    seeker_passes: int
    recruiter_likes: int
    recruiter_passes: int
    pending_reviews: int

    matches: int
    unmatched: int
    new_matches_7d: int
    like_rate: float       # share of seeker swipes that were likes
    match_rate: float      # share of seeker likes that turned into a match

    open_messages: int
    activity: list[DayActivity]
    top_jobs: list[TopJob]


class AdminUser(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime | None
    headline: str | None
    location: str | None
    picture_url: str | None
    profile_complete: bool
    has_voice: bool
    has_resume: bool
    swipes: int            # jobs swiped (seekers) or candidates reviewed (recruiters)
    jobs: int
    matches: int


class AdminJob(BaseModel):
    id: int
    title: str
    company: str | None
    location: str | None
    logo_url: str | None = None
    created_at: datetime | None
    recruiter_name: str
    recruiter_email: str
    likes: int
    passes: int
    pending: int
    matches: int


class AdminMatch(BaseModel):
    id: int
    status: str
    created_at: datetime | None
    candidate_name: str
    recruiter_name: str
    job_title: str
    company: str | None


class AdminMessage(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    topic: str
    message: str
    resolved: bool
    user_id: int | None
    created_at: datetime | None


class MessageUpdate(BaseModel):
    resolved: bool
