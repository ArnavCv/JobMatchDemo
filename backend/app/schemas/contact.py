from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class ContactCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    topic: Literal["general", "support", "recruiting", "privacy"] = "general"
    message: str = Field(min_length=10, max_length=2000)


class ContactReceipt(BaseModel):
    id: int
    message: str
