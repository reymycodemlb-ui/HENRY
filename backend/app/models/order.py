from datetime import datetime, timezone

from sqlalchemy import (
    Column, DateTime, Enum, Float, ForeignKey, Integer, String, Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class Order(Base):
    """Customer order."""

    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    status = Column(
        Enum("pending", "confirmed", "shipped", "delivered", "cancelled", name="order_status"),
        default="pending",
        nullable=False,
    )
    total = Column(Float, nullable=False, default=0.0)
    shipping_address = Column(Text, nullable=True)
    shipping_city = Column(String(100), nullable=True)
    shipping_phone = Column(String(20), nullable=True)
    notes = Column(Text, nullable=True)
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
    client = relationship("User", back_populates="orders", foreign_keys=[client_id])
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

    @property
    def item_count(self) -> int:
        return sum(item.quantity for item in self.items) if self.items else 0

    def __repr__(self):
        return f"<Order(id={self.id}, status='{self.status}', total={self.total})>"


class OrderItem(Base):
    """Individual item within an order."""

    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(
        Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    work_id = Column(
        Integer, ForeignKey("works.id", ondelete="SET NULL"), nullable=True
    )
    quantity = Column(Integer, nullable=False, default=1)
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)

    # Snapshot of work details at time of order (in case work is deleted later)
    work_title = Column(String(255), nullable=False)
    work_image = Column(String(500), nullable=True)

    # Relationships
    order = relationship("Order", back_populates="items")
    work = relationship("Work", back_populates="order_items")

    def __repr__(self):
        return f"<OrderItem(id={self.id}, work='{self.work_title}', qty={self.quantity})>"
