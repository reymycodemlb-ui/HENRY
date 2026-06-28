from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.message import Message
from app.models.user import User
from app.schemas.message import MessageCreate, MessageRead
from app.schemas.user import UserPublic

router = APIRouter(prefix="/messages", tags=["Messages"])


@router.post("/", response_model=MessageRead, status_code=status.HTTP_201_CREATED)
def send_message(
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.receiver_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous ne pouvez pas vous envoyer un message à vous-même.",
        )

    receiver = db.query(User).filter(User.id == payload.receiver_id).first()
    if not receiver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Destinataire non trouvé.",
        )

    new_msg = Message(
        sender_id=current_user.id,
        receiver_id=payload.receiver_id,
        content=payload.content,
        is_read=False,
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return new_msg


@router.get("/conversations", response_model=List[UserPublic])
def get_conversations(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    # Récupérer les ID uniques des interlocuteurs
    sent_to = (
        db.query(Message.receiver_id)
        .filter(Message.sender_id == current_user.id)
        .distinct()
    )
    received_from = (
        db.query(Message.sender_id)
        .filter(Message.receiver_id == current_user.id)
        .distinct()
    )

    partner_ids = set(
        [r[0] for r in sent_to.all()] + [r[0] for r in received_from.all()]
    )

    if not partner_ids:
        return []

    return (
        db.query(User)
        .filter(User.id.in_(partner_ids), User.is_active == True)
        .all()
    )


@router.get("/partner/{partner_id}", response_model=List[MessageRead])
def get_message_history(
    partner_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    messages = (
        db.query(Message)
        .filter(
            (
                (Message.sender_id == current_user.id)
                & (Message.receiver_id == partner_id)
            )
            | (
                (Message.sender_id == partner_id)
                & (Message.receiver_id == current_user.id)
            )
        )
        .order_by(Message.created_at.asc())
        .all()
    )

    # Marquer comme lu
    unread_messages = [
        m
        for m in messages
        if m.receiver_id == current_user.id and not m.is_read
    ]
    if unread_messages:
        for m in unread_messages:
            m.is_read = True
        db.commit()

    return messages


@router.get("/unread-count")
def get_unread_count(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    count = (
        db.query(Message)
        .filter(Message.receiver_id == current_user.id, Message.is_read == False)
        .count()
    )
    return {"count": count}
