from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.review import Review
from app.models.order import Order, OrderItem
from app.models.work import Work
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewRead

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.post("/", response_model=ReviewRead, status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    work = db.query(Work).filter(Work.id == payload.work_id).first()
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )

    # Vérifier l'achat de l'œuvre
    purchased = (
        db.query(OrderItem)
        .join(Order)
        .filter(
            Order.client_id == current_user.id,
            OrderItem.work_id == payload.work_id,
            Order.status.in_(["confirmed", "shipped", "delivered"]),
        )
        .first()
    )

    if not purchased:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous devez avoir acheté et validé cette œuvre pour laisser un avis.",
        )

    # Vérifier s'il a déjà laissé un avis
    existing = (
        db.query(Review)
        .filter(
            Review.user_id == current_user.id,
            Review.work_id == payload.work_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous avez déjà donné votre avis pour cette œuvre.",
        )

    new_review = Review(
        user_id=current_user.id,
        work_id=payload.work_id,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review


@router.get("/work/{work_id}", response_model=List[ReviewRead])
def get_work_reviews(work_id: int, db: Session = Depends(get_db)):
    return (
        db.query(Review)
        .filter(Review.work_id == work_id)
        .order_by(Review.created_at.desc())
        .all()
    )
