from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from app.schemas.user import UserPublic
from app.schemas.category import CategoryRead


class WorkBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    images: List[str] = []
    stock: int = Field(default=1, ge=0)
    materials: Optional[str] = None
    dimensions: Optional[str] = None
    weight: Optional[float] = None


class WorkCreate(WorkBase):
    category_id: Optional[int] = None


class WorkUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    images: Optional[List[str]] = None
    stock: Optional[int] = None
    materials: Optional[str] = None
    dimensions: Optional[str] = None
    weight: Optional[float] = None
    is_published: Optional[bool] = None
    category_id: Optional[int] = None


class WorkRead(WorkBase):
    id: int
    artisan_id: int
    category_id: Optional[int]
    is_published: bool
    is_featured: bool
    views_count: int
    created_at: datetime
    updated_at: datetime
    average_rating: Optional[float] = None
    review_count: int

    class Config:
        from_attributes = True


class WorkDetailRead(WorkRead):
    artisan: UserPublic
    category: Optional[CategoryRead] = None

    class Config:
        from_attributes = True
