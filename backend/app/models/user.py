from datetime import datetime, timezone

from sqlalchemy import (
    Boolean, Column, DateTime, Enum, Integer, String, Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    """User model — supports client, artisan, and admin roles."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(
        Enum("client", "artisan", "admin", name="user_role"),
        default="client",
        nullable=False,
    )
    avatar_url = Column(String(500), nullable=True)
    phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    artisan_profile = relationship(
        "ArtisanProfile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    works = relationship("Work", back_populates="artisan", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="client", foreign_keys="Order.client_id")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    sent_messages = relationship(
        "Message", back_populates="sender", foreign_keys="Message.sender_id"
    )
    received_messages = relationship(
        "Message", back_populates="receiver", foreign_keys="Message.receiver_id"
    )

    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"
