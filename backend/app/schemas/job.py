from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field

from app.schemas.user import UserPublic
from app.storage import public_url

class JobCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    company: str | None = None
    location: str | None = None
    skills: str | None = Field(default=None, description="Comma separated, e.g. 'python, fastapi, postgresql'")
    employment_type: str | None = None
    work_mode: str | None = None
    seniority: str | None = None
    experience_min: int | None = Field(default=None, ge=0, le=50)
    experience_max: int | None = Field(default=None, ge=0, le=50)
    salary_min: int | None = Field(default=None, ge=0, description="Lakhs per annum")
    salary_max: int | None = Field(default=None, ge=0, description="Lakhs per annum")
    openings: int | None = Field(default=None, ge=1)
    responsibilities: str | None = Field(default=None, description="One per line")
    benefits: str | None = Field(default=None, description="One per line")
    company_about: str | None = None
    company_size: str | None = None
    industry: str | None = None
    company_website: str | None = None

class JobUpdate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    company: str | None = None
    location: str | None = None
    skills: str | None = None
    employment_type: str | None = None
    work_mode: str | None = None
    seniority: str | None = None
    experience_min: int | None = Field(default=None, ge=0, le=50)
    experience_max: int | None = Field(default=None, ge=0, le=50)
    salary_min: int | None = Field(default=None, ge=0, description="Lakhs per annum")
    salary_max: int | None = Field(default=None, ge=0, description="Lakhs per annum")
    openings: int | None = Field(default=None, ge=1)
    responsibilities: str | None = Field(default=None, description="One per line")
    benefits: str | None = Field(default=None, description="One per line")
    company_about: str | None = None
    company_size: str | None = None
    industry: str | None = None
    company_website: str | None = None

class JobOut(BaseModel):
    """recruiter_id and recruiter are left out (None) whenever a job seeker is looking: seekers deal with
    the company, never with the person behind the post. See for_viewer()."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    recruiter_id: int | None = None
    title: str
    description: str
    company: str | None
    location: str | None
    skills: str | None
    employment_type: str | None = None
    work_mode: str | None = None
    seniority: str | None = None
    experience_min: int | None = None
    experience_max: int | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    openings: int | None = None
    responsibilities: str | None = None
    benefits: str | None = None
    company_about: str | None = None
    company_size: str | None = None
    industry: str | None = None
    company_website: str | None = None
    logo_path: str | None = None
    cover_image_path: str | None = None
    created_at: datetime | None
    recruiter: UserPublic | None = None

    @computed_field
    @property
    def logo_url(self) -> str | None:
        return public_url(self.logo_path)

    @computed_field
    @property
    def cover_image_url(self) -> str | None:
        return public_url(self.cover_image_path)

    @classmethod
    def for_viewer(cls, job, viewer_role: str) -> "JobOut":
        out = cls.model_validate(job)
        if viewer_role == "job_seeker":
            out.recruiter_id = None
            out.recruiter = None
        return out

class JobCard(JobOut):
    """A job in a seeker's swipe feed, with how well it fits their profile."""
    match_score: int
    matched_skills: list[str]

class JobWithStats(JobOut):
    """A recruiter's own job, with pipeline numbers."""
    likes: int
    pending_review: int
    matches: int
