from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from app.schemas.work import WorkRead


class OrderItemRead(BaseModel):
    id: int
    order_id: int
    work_id: Optional[int] = None
    quantity: int
    unit_price: float
    total_price: float
    work_title: str
    work_image: Optional[str] = None
    work: Optional[WorkRead] = None

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    shipping_address: str
    shipping_city: str
    shipping_phone: str
    notes: Optional[str] = None


class OrderRead(BaseModel):
    id: int
    client_id: int
    status: str
    total: float
    shipping_address: Optional[str] = None
    shipping_city: Optional[str] = None
    shipping_phone: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemRead] = []
    item_count: int

    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(pending|confirmed|shipped|delivered|cancelled)$")
