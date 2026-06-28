from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_artisan
from app.models.cart import CartItem
from app.models.order import Order, OrderItem
from app.models.work import Work
from app.models.user import User
from app.schemas.order import OrderCreate, OrderRead, OrderStatusUpdate, OrderItemRead

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le panier est vide.",
        )

    total = 0.0
    order_items_to_create = []

    for item in cart_items:
        work = db.query(Work).filter(Work.id == item.work_id).first()
        if not work or not work.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"L'œuvre '{item.work.title}' n'est plus disponible.",
            )
        if work.stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stock insuffisant pour '{work.title}'. Disponible : {work.stock}",
            )

        unit_price = work.price
        total_price = unit_price * item.quantity
        total += total_price

        order_item = OrderItem(
            work_id=work.id,
            quantity=item.quantity,
            unit_price=unit_price,
            total_price=total_price,
            work_title=work.title,
            work_image=work.images[0] if work.images else None,
        )
        order_items_to_create.append((order_item, work, item.quantity))

    order = Order(
        client_id=current_user.id,
        status="pending",
        total=total,
        shipping_address=payload.shipping_address,
        shipping_city=payload.shipping_city,
        shipping_phone=payload.shipping_phone,
        notes=payload.notes,
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    for order_item, work, qty in order_items_to_create:
        order_item.order_id = order.id
        db.add(order_item)
        work.stock -= qty

    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()

    db.commit()
    db.refresh(order)
    return order


@router.get("/", response_model=List[OrderRead])
def list_my_orders(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return (
        db.query(Order)
        .filter(Order.client_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/received", response_model=List[OrderItemRead])
def list_received_orders(
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    return (
        db.query(OrderItem)
        .join(Work)
        .filter(Work.artisan_id == current_artisan.id)
        .order_by(OrderItem.id.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderRead)
def get_order_by_id(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée.",
        )

    is_client = order.client_id == current_user.id
    is_seller = False

    if not is_client and current_user.role == "artisan":
        has_item = (
            db.query(OrderItem)
            .join(Work)
            .filter(
                OrderItem.order_id == order.id,
                Work.artisan_id == current_user.id,
            )
            .first()
        )
        if has_item:
            is_seller = True

    if not is_client and not is_seller and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à voir cette commande.",
        )

    return order


@router.put("/{order_id}/status", response_model=OrderRead)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Commande non trouvée.",
        )

    can_update = False
    if current_user.role == "admin":
        can_update = True
    elif current_user.role == "artisan":
        has_item = (
            db.query(OrderItem)
            .join(Work)
            .filter(
                OrderItem.order_id == order.id,
                Work.artisan_id == current_user.id,
            )
            .first()
        )
        if has_item:
            can_update = True
    elif current_user.id == order.client_id:
        if payload.status == "cancelled" and order.status == "pending":
            can_update = True

    if not can_update:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier le statut de cette commande.",
        )

    if payload.status == "cancelled" and order.status != "cancelled":
        for item in order.items:
            if item.work:
                item.work.stock += item.quantity

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
