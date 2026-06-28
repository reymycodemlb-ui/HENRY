from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.core.database import Base


class CartItem(Base):
    """Temporary cart item for a user."""

    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    work_id = Column(
        Integer, ForeignKey("works.id", ondelete="CASCADE"), nullable=False
    )
    quantity = Column(Integer, nullable=False, default=1)
    created_at = Column(
        DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="cart_items")
    work = relationship("Work", back_populates="cart_items")

    def __repr__(self):
        return f"<CartItem(user_id={self.user_id}, work_id={self.work_id}, qty={self.quantity})>"
