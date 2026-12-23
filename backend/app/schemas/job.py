from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserPublic

class JobCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    company: str | None = None
    location: str | None = None
    skills: str | None = Field(default=None, description="Comma separated, e.g. 'python, fastapi, postgresql'")

class JobUpdate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    company: str | None = None
    location: str | None = None
    skills: str | None = None

class JobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    recruiter_id: int
    title: str
    description: str
    company: str | None
    location: str | None
    skills: str | None
    created_at: datetime | None
    recruiter: UserPublic

class JobCard(JobOut):
    """A job in a seeker's swipe feed, with how well it fits their profile."""
    match_score: int
    matched_skills: list[str]

class JobWithStats(JobOut):
    """A recruiter's own job, with pipeline numbers."""
    likes: int
    pending_review: int
    matches: int
