from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.user import UserPublic


class ReviewBase(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class ReviewCreate(ReviewBase):
    work_id: int


class ReviewRead(ReviewBase):
    id: int
    user_id: int
    work_id: int
    created_at: datetime
    user: UserPublic

    class Config:
        from_attributes = True
