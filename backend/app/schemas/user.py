from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserRead(BaseModel):
    """Public user information."""
    id: int
    email: EmailStr
    full_name: str
    role: str
    avatar_url: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    """Fields a user can update on their own profile."""
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None
    avatar_url: Optional[str] = None


class EmailChangeRequest(BaseModel):
    """Request to change email address."""
    new_email: EmailStr
    current_password: str


class PasswordChangeRequest(BaseModel):
    """Request to change password."""
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


class UserPublic(BaseModel):
    """Minimal public profile (for listings, reviews, etc.)."""
    id: int
    full_name: str
    role: str
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True
