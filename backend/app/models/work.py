from datetime import datetime, timezone

from sqlalchemy import (
    Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class Work(Base):
    """Artistic work published by an artisan."""

    __tablename__ = "works"

    id = Column(Integer, primary_key=True, index=True)
    artisan_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    category_id = Column(
        Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)
    images = Column(JSON, default=list)  # List of image URLs
    stock = Column(Integer, default=1, nullable=False)
    materials = Column(String(500), nullable=True)
    dimensions = Column(String(200), nullable=True)  # e.g. "30x40 cm"
    weight = Column(Float, nullable=True)  # in kg
    is_published = Column(Boolean, default=True, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)
    views_count = Column(Integer, default=0, nullable=False)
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
    artisan = relationship("User", back_populates="works")
    category = relationship("Category", back_populates="works")
    order_items = relationship("OrderItem", back_populates="work")
    reviews = relationship("Review", back_populates="work", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="work", cascade="all, delete-orphan")

    @property
    def average_rating(self) -> float | None:
        if not self.reviews:
            return None
        return sum(r.rating for r in self.reviews) / len(self.reviews)

    @property
    def review_count(self) -> int:
        return len(self.reviews) if self.reviews else 0

    def __repr__(self):
        return f"<Work(id={self.id}, title='{self.title}', price={self.price})>"
