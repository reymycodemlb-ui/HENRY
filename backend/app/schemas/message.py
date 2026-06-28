from datetime import datetime
from pydantic import BaseModel, Field
from app.schemas.user import UserPublic


class MessageCreate(BaseModel):
    receiver_id: int
    content: str = Field(..., min_length=1)


class MessageRead(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    is_read: bool
    created_at: datetime
    sender: UserPublic
    receiver: UserPublic

    class Config:
        from_attributes = True
