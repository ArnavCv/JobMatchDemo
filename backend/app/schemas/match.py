from datetime import datetime

from pydantic import BaseModel

from app.schemas.job import JobOut
from app.schemas.profile import ProfileOut
from app.schemas.user import UserOut


class MatchOut(BaseModel):
    """Once matched, both sides see each other's contact details (UserOut includes email)."""
    id: int
    status: str
    is_new: bool
    created_at: datetime | None
    job: JobOut
    candidate: UserOut
    candidate_profile: ProfileOut | None
    recruiter: UserOut
    match_score: int
