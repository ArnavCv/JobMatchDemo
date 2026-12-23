from datetime import datetime

from sqlalchemy import TIMESTAMP, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True
    )

    # Short one-liner shown on the swipe card, e.g. "Backend Engineer | Python, FastAPI"
    # or, for recruiters, "Talent Partner @ Acme"
    headline: Mapped[str | None] = mapped_column(String, nullable=True)
    location: Mapped[str | None] = mapped_column(String, nullable=True)

    # Comma separated, e.g. "python, fastapi, postgresql" (used for match scoring)
    skills: Mapped[str | None] = mapped_column(Text, nullable=True)
    experience: Mapped[str | None] = mapped_column(Text, nullable=True)
    profile_picture_path: Mapped[str | None] = mapped_column(String, nullable=True)
    resume_path: Mapped[str | None] = mapped_column(String, nullable=True)
    # Optional "Tell me about yourself" audio clip shown on the profile card
    voice_note_path: Mapped[str | None] = mapped_column(String, nullable=True)

    # LinkedIn-style details. Work history and education are one entry per line:
    #   "Backend Engineer | Swiggy | 2021 - Present | Built the order tracking APIs"
    years_experience: Mapped[int | None] = mapped_column(Integer, nullable=True)
    work_history: Mapped[str | None] = mapped_column(Text, nullable=True)
    education: Mapped[str | None] = mapped_column(Text, nullable=True)
    certifications: Mapped[str | None] = mapped_column(Text, nullable=True)
    languages: Mapped[str | None] = mapped_column(String, nullable=True)
    work_mode: Mapped[str | None] = mapped_column(String, nullable=True)       # Remote, Hybrid, On-site, Open to any
    availability: Mapped[str | None] = mapped_column(String, nullable=True)    # e.g. "Immediately", "30 days notice"
    linkedin_url: Mapped[str | None] = mapped_column(String, nullable=True)
    portfolio_url: Mapped[str | None] = mapped_column(String, nullable=True)
    cover_image_path: Mapped[str | None] = mapped_column(String, nullable=True)

    created_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True),
        server_default=text("now()")
    )
