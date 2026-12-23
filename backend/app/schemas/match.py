from datetime import datetime

from pydantic import BaseModel

from app.schemas.job import JobOut
from app.schemas.profile import ProfileOut
from app.schemas.user import UserOut


class MatchOut(BaseModel):
    """Once matched, the recruiter sees the candidate's contact details (UserOut includes email).
    The seeker sees the company: recruiter is None and the job carries no recruiter info."""
    id: int
    status: str
    is_new: bool
    created_at: datetime | None
    job: JobOut
    candidate: UserOut
    candidate_profile: ProfileOut | None
    recruiter: UserOut | None = None
    match_score: int
