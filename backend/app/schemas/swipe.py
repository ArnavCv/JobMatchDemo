from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.profile import ProfileOut
from app.schemas.user import UserPublic


class SwipeCreate(BaseModel):
    """Job seeker swipes on a job. action: true = like (swipe right), false = pass (swipe left)."""
    job_id: int
    action: bool


class CandidateSwipeCreate(BaseModel):
    """Recruiter swipes on a candidate who liked one of their jobs."""
    job_id: int
    candidate_id: int
    action: bool


class SwipeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    job_id: int
    action: bool
    created_at: datetime | None


class SwipeResult(BaseModel):
    swipe: SwipeOut
    is_match: bool = Field(description="True when this swipe completed a mutual like")
    match_id: int | None = None
    message: str


class CandidateCard(BaseModel):
    """A candidate in a recruiter's review queue for one job (contact details hidden until a match)."""
    user: UserPublic
    profile: ProfileOut | None
    match_score: int
    matched_skills: list[str]
    liked_at: datetime | None
    recruiter_decision: bool | None = Field(description="None = not reviewed yet")
