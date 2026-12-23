from datetime import datetime

from sqlalchemy import (
    TIMESTAMP,
    Boolean,
    ForeignKey,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class CandidateSwipe(Base):
    """A recruiter swiping on a candidate *for one of their jobs* (recruiter -> seeker, scoped to a job).

    Kept as its own table instead of adding a direction column to Swipe (Architecture doc, Section 4,
    option b): the recruiter is implied by the job's owner, and both tables keep a simple
    one-swipe-per-pair unique constraint.
    """
    __tablename__ = "candidate_swipes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    job_id: Mapped[int] = mapped_column(
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False
    )

    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    action: Mapped[bool] = mapped_column(Boolean, nullable=False)

    created_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True),
        server_default=text("now()")
    )

    __table_args__ = (
        UniqueConstraint(
            "job_id",
            "candidate_id",
            name="uq_candidate_swipe_job_candidate"
        ),
    )
