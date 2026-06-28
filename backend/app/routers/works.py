import os
import shutil
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_artisan
from app.models.work import Work
from app.models.category import Category
from app.models.user import User
from app.schemas.work import WorkCreate, WorkDetailRead, WorkUpdate

router = APIRouter(prefix="/works", tags=["Artistic Works"])


@router.get("/", response_model=List[WorkDetailRead])
def list_works(
    q: Optional[str] = None,
    category_id: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    artisan_id: Optional[int] = None,
    featured: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Work).filter(Work.is_published == True)

    if q:
        query = query.filter(
            (Work.title.ilike(f"%{q}%")) | (Work.description.ilike(f"%{q}%"))
        )
    if category_id:
        query = query.filter(Work.category_id == category_id)
    if min_price is not None:
        query = query.filter(Work.price >= min_price)
    if max_price is not None:
        query = query.filter(Work.price <= max_price)
    if artisan_id:
        query = query.filter(Work.artisan_id == artisan_id)
    if featured is not None:
        query = query.filter(Work.is_featured == featured)

    return query.all()


@router.get("/{work_id}", response_model=WorkDetailRead)
def get_work(work_id: int, db: Session = Depends(get_db)):
    work = db.query(Work).filter(Work.id == work_id).first()
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )
    # Incrémenter le compteur de vues
    work.views_count += 1
    db.commit()
    db.refresh(work)
    return work


@router.post("/", response_model=WorkDetailRead, status_code=status.HTTP_201_CREATED)
def create_work(
    payload: WorkCreate,
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    if payload.category_id:
        cat = db.query(Category).filter(Category.id == payload.category_id).first()
        if not cat:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Catégorie non trouvée.",
            )

    new_work = Work(
        artisan_id=current_artisan.id,
        category_id=payload.category_id,
        title=payload.title,
        description=payload.description,
        price=payload.price,
        images=payload.images,
        stock=payload.stock,
        materials=payload.materials,
        dimensions=payload.dimensions,
        weight=payload.weight,
        is_published=True,
    )
    db.add(new_work)
    db.commit()
    db.refresh(new_work)
    return new_work


@router.put("/{work_id}", response_model=WorkDetailRead)
def update_work(
    work_id: int,
    payload: WorkUpdate,
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    work = db.query(Work).filter(Work.id == work_id).first()
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )
    if work.artisan_id != current_artisan.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier cette œuvre.",
        )

    if payload.category_id:
        cat = db.query(Category).filter(Category.id == payload.category_id).first()
        if not cat:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Catégorie non trouvée.",
            )

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(work, field, value)

    db.commit()
    db.refresh(work)
    return work


@router.delete("/{work_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_work(
    work_id: int,
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    work = db.query(Work).filter(Work.id == work_id).first()
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )
    if work.artisan_id != current_artisan.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à supprimer cette œuvre.",
        )

    db.delete(work)
    db.commit()
    return


@router.post("/{work_id}/upload-image", response_model=WorkDetailRead)
def upload_work_image(
    work_id: int,
    file: UploadFile = File(...),
    current_artisan: User = Depends(get_current_artisan),
    db: Session = Depends(get_db),
):
    work = db.query(Work).filter(Work.id == work_id).first()
    if not work:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Œuvre d'art non trouvée.",
        )
    if work.artisan_id != current_artisan.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier cette œuvre.",
        )

    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in settings.allowed_extensions_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Extension de fichier non autorisée. Les extensions autorisées sont : {settings.ALLOWED_EXTENSIONS}",
        )

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    unique_filename = f"{uuid.uuid4()}{file_ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, unique_filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    current_images = list(work.images) if work.images else []
    image_url = f"/uploads/{unique_filename}"
    current_images.append(image_url)
    work.images = current_images

    db.commit()
    db.refresh(work)
    return work
