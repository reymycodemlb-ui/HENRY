import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import create_tables, SessionLocal
from app.core.security import hash_password
from app.models.category import Category
from app.models.user import User
from app.models.work import Work
from app.models.artisan_profile import ArtisanProfile

from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.works import router as works_router
from app.routers.categories import router as categories_router
from app.routers.cart import router as cart_router
from app.routers.orders import router as orders_router
from app.routers.reviews import router as reviews_router
from app.routers.messages import router as messages_router
from app.routers.admin import router as admin_router

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="API pour le Marché Digital des Œuvres Artistiques",
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# S'assurer que le dossier d'uploads existe et le monter
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Inclusion des routeurs
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(works_router, prefix="/api/v1")
app.include_router(categories_router, prefix="/api/v1")
app.include_router(cart_router, prefix="/api/v1")
app.include_router(orders_router, prefix="/api/v1")
app.include_router(reviews_router, prefix="/api/v1")
app.include_router(messages_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")


@app.on_event("startup")
def on_startup():
    # Créer les tables si elles n'existent pas
    create_tables()

    # Remplir la base de données avec des données d'exemple
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()


def seed_data(db: Session):
    # Insérer les catégories initiales
    if db.query(Category).count() == 0:
        cats = [
            Category(
                name="Peinture",
                slug="peinture",
                description="Tableaux, toiles, acryliques et huiles",
                icon="🎨",
            ),
            Category(
                name="Sculpture",
                slug="sculpture",
                description="Œuvres en bois, pierre, métal et argile",
                icon="🗿",
            ),
            Category(
                name="Photographie",
                slug="photographie",
                description="Tirages d'art originaux et photographies créatives",
                icon="📷",
            ),
            Category(
                name="Dessin",
                slug="dessin",
                description="Croquis, fusains, illustrations et aquarelles",
                icon="✏️",
            ),
            Category(
                name="Céramique & Poterie",
                slug="ceramique",
                description="Vases, vaisselles artisanales et sculptures en terre cuite",
                icon="🏺",
            ),
        ]
        db.add_all(cats)
        db.commit()

    # Insérer les utilisateurs de test
    if db.query(User).count() == 0:
        admin = User(
            email="admin@marche.com",
            hashed_password=hash_password("admin123"),
            full_name="Directeur de la Galerie (Admin)",
            role="admin",
            avatar_url="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
        )
        artisan = User(
            email="artisan@marche.com",
            hashed_password=hash_password("artisan123"),
            full_name="Jean Dupont",
            role="artisan",
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        )
        client = User(
            email="client@marche.com",
            hashed_password=hash_password("client123"),
            full_name="Marie Martin",
            role="client",
            avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
        )
        db.add_all([admin, artisan, client])
        db.commit()
        db.refresh(artisan)

        # Créer le profil de l'artisan
        artisan_profile = ArtisanProfile(
            user_id=artisan.id,
            bio="Artiste peintre passionné avec plus de 15 ans d'expérience dans l'expressionnisme moderne et la technique de la peinture au couteau.",
            photo_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
            specialties=["Peinture à l'huile", "Acrylique sur toile", "Art abstrait"],
            location="Paris, France",
            website="https://jeandupont-art.fr",
            is_verified=True,
        )
        db.add(artisan_profile)
        db.commit()

        # Insérer des œuvres pour cet artisan
        cat_peinture = (
            db.query(Category).filter(Category.slug == "peinture").first()
        )
        cat_sculpture = (
            db.query(Category).filter(Category.slug == "sculpture").first()
        )

        work1 = Work(
            artisan_id=artisan.id,
            category_id=cat_peinture.id if cat_peinture else None,
            title="Éclat d'Automne",
            description="Une magnifique toile acrylique représentant l'énergie et les couleurs chatoyantes de la forêt en automne. Réalisée entièrement au couteau pour donner de l'épaisseur et du relief.",
            price=450.00,
            images=[
                "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600"
            ],
            stock=1,
            materials="Acrylique sur toile de lin, châssis en bois",
            dimensions="80x60 cm",
            weight=1.5,
            is_published=True,
            is_featured=True,
        )
        work2 = Work(
            artisan_id=artisan.id,
            category_id=cat_peinture.id if cat_peinture else None,
            title="Horizon Profond",
            description="Une œuvre abstraite explorant les nuances de bleu marine, de turquoise et de touches dorées à la feuille d'or, inspirée par la mer lors d'une tempête bretonne.",
            price=680.00,
            images=[
                "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600"
            ],
            stock=1,
            materials="Peinture à l'huile et feuille d'or 24k sur toile",
            dimensions="100x100 cm",
            weight=2.5,
            is_published=True,
            is_featured=True,
        )
        work3 = Work(
            artisan_id=artisan.id,
            category_id=cat_sculpture.id if cat_sculpture else None,
            title="L'Envol en Bronze",
            description="Sculpture en bronze patiné à la main posée sur un socle en marbre noir de carrare, représentant une forme élancée et stylisée évoquant le vol majestueux d'un albatros.",
            price=1200.00,
            images=[
                "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=600"
            ],
            stock=1,
            materials="Bronze patiné à chaud, socle en marbre",
            dimensions="45x25x20 cm",
            weight=8.0,
            is_published=True,
            is_featured=False,
        )
        db.add_all([work1, work2, work3])
        db.commit()


@app.get("/")
def read_root():
    return {
        "message": "Bienvenue sur l'API du Marché Digital des Œuvres Artistiques",
        "version": settings.APP_VERSION,
    }
