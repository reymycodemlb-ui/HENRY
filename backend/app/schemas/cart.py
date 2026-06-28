from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.work import WorkRead


class CartItemBase(BaseModel):
    work_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemCreate(CartItemBase):
    pass


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1)


class CartItemRead(CartItemBase):
    id: int
    user_id: int
    created_at: datetime
    work: WorkRead

    class Config:
        from_attributes = True
