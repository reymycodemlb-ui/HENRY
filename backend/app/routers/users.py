from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_artisan
from app.models.user import User
from app.models.artisan_profile import ArtisanProfile
from app.schemas.user import UserRead, UserUpdate, EmailChangeRequest, PasswordChangeRequest
from app.schemas.artisan import ArtisanProfileRead, ArtisanProfileUpdate
from app.core.config import settings
from app.core.security import verify_password, hash_password
import os

router = APIRouter(prefix="/users", tags=["Users & Artisans"])


@router.put("/me", response_model=UserRead)
def update_profile(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/me/change-email")
def change_email(
    payload: EmailChangeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Verify current password
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mot de passe actuel incorrect.",
        )
    
    # Check if new email already exists
    existing_user = db.query(User).filter(User.email == payload.new_email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cet e-mail est déjà utilisé.",
        )
    
    # Update email
    current_user.email = payload.new_email
    db.commit()
    db.refresh(current_user)
    
    return {"message": "E-mail mis à jour avec succès.", "email": current_user.email}


@router.post("/me/change-password")
def change_password(
    payload: PasswordChangeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Verify current password
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mot de passe actuel incorrect.",
        )
    
    # Update password
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    db.refresh(current_user)
    
    return {"message": "Mot de passe mis à jour avec succès."}


@router.post("/me/upload-avatar")
def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate file type
    allowed_extensions = settings.allowed_extensions_list
    file_extension = os.path.splitext(file.filename)[1].lower()
    
    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Type de fichier non autorisé. Seules les images sont acceptées.",
        )

    # Validate file size
    file_size = 0
    content = file.file.read()
    file_size = len(content)
    
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le fichier est trop lourd. La taille maximale est de 5MB.",
        )

    # Save file with sanitized filename
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    # Remove spaces from filename
    safe_filename = file.filename.replace(" ", "_").replace("(", "").replace(")", "")
    file_extension = os.path.splitext(safe_filename)[1].lower()
    file_path = os.path.join(settings.UPLOAD_DIR, f"user_avatar_{current_user.id}{file_extension}")
    
    with open(file_path, "wb") as f:
        f.write(content)

    # Update user avatar URL
    avatar_url = f"/uploads/user_avatar_{current_user.id}{file_extension}"
    current_user.avatar_url = avatar_url
    db.commit()
    db.refresh(current_user)

    return {"avatar_url": avatar_url}


@router.get("/artisan/profile", response_model=ArtisanProfileRead)
def get_my_artisan_profile(
    current_artisan: User = Depends(get_current_artisan), db: Session = Depends(get_db)
):
    profile = (
        db.query(ArtisanProfile)
        .filter(ArtisanProfile.user_id == current_artisan.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profil d'artisan non trouvé.",
        )
    return profile


@router.put("/artisan/profile", response_model=ArtisanProfileRead)
def update_my_artisan_profile(
    payload: ArtisanProfileUpdate,
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(ArtisanProfile)
        .filter(ArtisanProfile.user_id == current_artisan.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profil d'artisan non trouvé.",
        )
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/artisans", response_model=List[UserRead])
def list_artisans(db: Session = Depends(get_db)):
    return db.query(User).filter(User.role == "artisan", User.is_active == True).all()


@router.get("/artisans/{user_id}/profile", response_model=ArtisanProfileRead)
def get_artisan_profile_by_id(user_id: int, db: Session = Depends(get_db)):
    profile = (
        db.query(ArtisanProfile).filter(ArtisanProfile.user_id == user_id).first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profil d'artisan non trouvé pour cet utilisateur.",
        )
    return profile
