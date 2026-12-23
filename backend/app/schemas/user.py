from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict, Field
from typing import Literal

class UserCreate(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    password: str = Field(min_length=6)
    role: Literal["job_seeker", "recruiter"]

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime | None = None

class UserPublic(BaseModel):
    """What other users can see about someone before a match (no contact details)."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    role: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str
