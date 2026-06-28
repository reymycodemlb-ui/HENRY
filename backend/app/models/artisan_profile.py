from datetime import datetime, timezone

from sqlalchemy import (
    Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class ArtisanProfile(Base):
    """Extended profile for artisan users."""

    __tablename__ = "artisan_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    bio = Column(Text, nullable=True)
    photo_url = Column(String(500), nullable=True)
    specialties = Column(JSON, default=list)  # e.g. ["Peinture", "Sculpture"]
    location = Column(String(255), nullable=True)
    website = Column(String(500), nullable=True)
    is_verified = Column(Boolean, default=False, nullable=False)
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
    user = relationship("User", back_populates="artisan_profile")

    def __repr__(self):
        return f"<ArtisanProfile(id={self.id}, user_id={self.user_id})>"
