from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field

from app.storage import public_url


class ProfileCreate(BaseModel):
    headline: str | None = None
    location: str | None = None
    skills: str | None = None
    experience: str | None = None


class ProfileUpdate(BaseModel):
    """Partial update: only the fields you send are changed."""
    headline: str | None = None
    location: str | None = None
    skills: str | None = None
    experience: str | None = None


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    headline: str | None
    location: str | None
    skills: str | None
    experience: str | None
    profile_picture_path: str | None
    resume_path: str | None
    voice_note_path: str | None
    created_at: datetime | None

    @computed_field
    @property
    def profile_picture_url(self) -> str | None:
        return public_url(self.profile_picture_path)

    @computed_field
    @property
    def resume_url(self) -> str | None:
        return public_url(self.resume_path)

    @computed_field
    @property
    def voice_note_url(self) -> str | None:
        return public_url(self.voice_note_path)


class MyProfileOut(ProfileOut):
    """Own profile, plus whether it's complete enough to start swiping."""
    is_complete: bool
    missing_fields: list[str]
