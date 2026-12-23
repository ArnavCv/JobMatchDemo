from datetime import datetime

from sqlalchemy import TIMESTAMP, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.user import User


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    recruiter_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    title: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    company: Mapped[str | None] = mapped_column(String, nullable=True)
    location: Mapped[str | None] = mapped_column(String, nullable=True)
    # Comma separated required skills, compared against a seeker's profile skills
    skills: Mapped[str | None] = mapped_column(Text, nullable=True)

    # The details people look for before applying
    employment_type: Mapped[str | None] = mapped_column(String, nullable=True)   # Full-time, Contract, Internship...
    work_mode: Mapped[str | None] = mapped_column(String, nullable=True)         # Remote, Hybrid, On-site
    seniority: Mapped[str | None] = mapped_column(String, nullable=True)         # Entry, Mid, Senior, Lead
    experience_min: Mapped[int | None] = mapped_column(Integer, nullable=True)   # years
    experience_max: Mapped[int | None] = mapped_column(Integer, nullable=True)
    salary_min: Mapped[int | None] = mapped_column(Integer, nullable=True)       # lakhs per annum
    salary_max: Mapped[int | None] = mapped_column(Integer, nullable=True)
    openings: Mapped[int | None] = mapped_column(Integer, nullable=True)
    responsibilities: Mapped[str | None] = mapped_column(Text, nullable=True)    # one per line
    benefits: Mapped[str | None] = mapped_column(Text, nullable=True)            # one per line

    # About the company. Seekers only ever see the company, never the recruiter behind the post.
    company_about: Mapped[str | None] = mapped_column(Text, nullable=True)
    company_size: Mapped[str | None] = mapped_column(String, nullable=True)
    industry: Mapped[str | None] = mapped_column(String, nullable=True)
    company_website: Mapped[str | None] = mapped_column(String, nullable=True)
    logo_path: Mapped[str | None] = mapped_column(String, nullable=True)
    cover_image_path: Mapped[str | None] = mapped_column(String, nullable=True)

    created_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True),
        server_default=text("now()")
    )

    recruiter: Mapped[User] = relationship()
