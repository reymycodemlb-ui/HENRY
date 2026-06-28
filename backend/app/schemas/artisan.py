from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class ArtisanProfileBase(BaseModel):
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    specialties: List[str] = []
    location: Optional[str] = None
    website: Optional[str] = None


class ArtisanProfileCreate(ArtisanProfileBase):
    pass


class ArtisanProfileUpdate(ArtisanProfileBase):
    pass


class ArtisanProfileRead(ArtisanProfileBase):
    id: int
    user_id: int
    is_verified: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
