from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.cart import CartItem
from app.models.work import Work
from app.models.user import User
from app.schemas.cart import CartItemCreate, CartItemRead, CartItemUpdate

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("/", response_model=List[CartItemRead])
def get_cart(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return db.query(CartItem).filter(CartItem.user_id == current_user.id).all()


@router.post("/", response_model=CartItemRead, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    payload: CartItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    work = (
        db.query(Work)
        .filter(Work.id == payload.work_id, Work.is_published == True)
        .first()
    )
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )
    if work.stock < payload.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stock insuffisant. Stock disponible : {work.stock}",
        )

    existing_item = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.work_id == payload.work_id,
        )
        .first()
    )

    if existing_item:
        new_qty = existing_item.quantity + payload.quantity
        if work.stock < new_qty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stock insuffisant pour cette quantité cumulée. Stock disponible : {work.stock}",
            )
        existing_item.quantity = new_qty
        db.commit()
        db.refresh(existing_item)
        return existing_item

    new_item = CartItem(
        user_id=current_user.id,
        work_id=payload.work_id,
        quantity=payload.quantity,
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@router.put("/{item_id}", response_model=CartItemRead)
def update_cart_item(
    item_id: int,
    payload: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Élément du panier non trouvé.",
        )

    work = db.query(Work).filter(Work.id == item.work_id).first()
    if work.stock < payload.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stock insuffisant. Stock disponible : {work.stock}",
        )

    item.quantity = payload.quantity
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_cart(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Élément du panier non trouvé.",
        )
    db.delete(item)
    db.commit()
    return


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return
