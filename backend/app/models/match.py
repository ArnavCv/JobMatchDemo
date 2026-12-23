from datetime import datetime

from sqlalchemy import (
    TIMESTAMP,
    Boolean,
    ForeignKey,
    String,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.job import Job
from app.models.user import User


class Match(Base):
    __tablename__ = "matches"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # The job seeker side of the match (the recruiter side is job.recruiter)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    job_id: Mapped[int] = mapped_column(
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False
    )

    # "matched" or "unmatched"
    status: Mapped[str] = mapped_column(
        String,
        nullable=False,
        default="matched"
    )

    # In-app "new match" badge per side, flipped when that side opens their matches
    seeker_seen: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    recruiter_seen: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    created_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True),
        server_default=text("now()")
    )

    candidate: Mapped[User] = relationship()
    job: Mapped[Job] = relationship()

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "job_id",
            name="uq_match_user_job"
        ),
    )
