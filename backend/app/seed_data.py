import logging
import uuid
from sqlalchemy import func
from app.database import SessionLocal, init_db
from app.models.user import User, Profile, UserRole
from app.models.campaign import Campaign
from app.models.application import Application, DeliverableEvidence
from app.models.collaboration import CollaborationAgreement
from app.models.rating import Rating
from app.models.message import Message, Notification
from app.core.security import get_password_hash, verify_password

logger = logging.getLogger(__name__)

VALID_DEMO_EMAILS = {
    "admin@nexora.co",
    "marca@cucutagourmet.com",
    "sofia@cucutafoodie.com",
    "carlos@cucutafit.com",
}

DEMO_CREDENTIALS = {
    "admin@nexora.co": "AdminPass123!",
    "marca@cucutagourmet.com": "BrandPass123!",
    "sofia@cucutafoodie.com": "CreatorPass123!",
    "carlos@cucutafit.com": "CreatorPass123!",
}


def _seed_uuid(key: str) -> str:
    """Deterministic UUIDv5 so ephemeral Serverless instances share identical seed IDs."""
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"nexora:seed:{key}"))


def cleanup_fake_data(db) -> None:
    """Elimina todas las campañas simuladas, acuerdos, evidencias y usuarios temporales/falsos."""
    try:
        db.query(DeliverableEvidence).delete()
        db.query(CollaborationAgreement).delete()
        db.query(Application).delete()
        db.query(Campaign).delete()
        db.query(Rating).delete()
        db.query(Message).delete()
        db.query(Notification).delete()

        # Eliminar usuarios residuales que no sean las cuentas demo oficiales
        extra_users = db.query(User).filter(~func.lower(User.email).in_(VALID_DEMO_EMAILS)).all()
        for u in extra_users:
            db.delete(u)

        # Resetear perfiles a estado inicial limpio y real (sin valoraciones ficticias)
        for u in db.query(User).all():
            if u.profile:
                u.profile.average_rating = 0.0
                u.profile.verified_reviews_count = 0
                u.profile.portfolio_samples = None

        db.commit()
        logger.info("Fake data and non-credential users purged successfully.")
    except Exception as e:
        db.rollback()
        logger.warning(f"Cleanup fake data notice: {e}")


def seed():
    init_db()
    db = SessionLocal()

    try:
        # Siempre asegurar limpieza de campañas falsas y usuarios de prueba
        cleanup_fake_data(db)

        # Verificar y asegurar que las 4 cuentas oficiales con credenciales intactas existan
        # 1. Admin Demo
        admin = db.query(User).filter(func.lower(User.email) == "admin@nexora.co").first()
        if not admin:
            admin = User(
                id=_seed_uuid("user:admin"),
                email="admin@nexora.co",
                hashed_password=get_password_hash("AdminPass123!"),
                role=UserRole.ADMINISTRADOR.value,
                is_active=True
            )
            db.add(admin)
            db.flush()
            admin_profile = Profile(
                id=_seed_uuid("profile:admin"),
                user_id=admin.id,
                display_name="Director de Calidad Nexora",
                bio="Auditoría, resolución de controversias y supervisión de cumplimiento.",
                location_declared="Cúcuta, Colombia",
                niche="Operaciones B2B"
            )
            db.add(admin_profile)
        elif not verify_password("AdminPass123!", admin.hashed_password):
            admin.hashed_password = get_password_hash("AdminPass123!")

        # 2. Marca Demo (Cúcuta Gourmet)
        brand = db.query(User).filter(func.lower(User.email) == "marca@cucutagourmet.com").first()
        if not brand:
            brand = User(
                id=_seed_uuid("user:brand"),
                email="marca@cucutagourmet.com",
                hashed_password=get_password_hash("BrandPass123!"),
                role=UserRole.MARCA.value,
                is_active=True
            )
            db.add(brand)
            db.flush()
            brand_profile = Profile(
                id=_seed_uuid("profile:brand"),
                user_id=brand.id,
                display_name="Cúcuta Gourmet & Café",
                bio="Cadena gastronómica local especializada en experiencias culinarias tradicionales de Norte de Santander.",
                location_declared="Cúcuta, Colombia",
                niche="Gastronomía",
                average_rating=0.0,
                verified_reviews_count=0
            )
            db.add(brand_profile)
        elif not verify_password("BrandPass123!", brand.hashed_password):
            brand.hashed_password = get_password_hash("BrandPass123!")

        # 3. Creador Sofía
        creator1 = db.query(User).filter(func.lower(User.email) == "sofia@cucutafoodie.com").first()
        if not creator1:
            creator1 = User(
                id=_seed_uuid("user:creator1"),
                email="sofia@cucutafoodie.com",
                hashed_password=get_password_hash("CreatorPass123!"),
                role=UserRole.CREADOR.value,
                is_active=True
            )
            db.add(creator1)
            db.flush()
            creator1_profile = Profile(
                id=_seed_uuid("profile:creator1"),
                user_id=creator1.id,
                display_name="Sofía Castro",
                bio="Creadora de contenido gastronómico y cultural.",
                location_declared="Cúcuta, Colombia",
                niche="Gastronomía",
                languages="Español",
                average_rating=0.0,
                verified_reviews_count=0,
                current_media_kit_version=1,
                has_infractions=False,
                is_available=True,
                is_verified=True,
                has_debts=False,
                followers_declared=8650
            )
            db.add(creator1_profile)
        elif not verify_password("CreatorPass123!", creator1.hashed_password):
            creator1.hashed_password = get_password_hash("CreatorPass123!")

        # 4. Creador Carlos
        creator2 = db.query(User).filter(func.lower(User.email) == "carlos@cucutafit.com").first()
        if not creator2:
            creator2 = User(
                id=_seed_uuid("user:creator2"),
                email="carlos@cucutafit.com",
                hashed_password=get_password_hash("CreatorPass123!"),
                role=UserRole.CREADOR.value,
                is_active=True
            )
            db.add(creator2)
            db.flush()
            creator2_profile = Profile(
                id=_seed_uuid("profile:creator2"),
                user_id=creator2.id,
                display_name="Carlos Méndez",
                bio="Rutinas de entrenamiento, hábitos saludables y bienestar.",
                location_declared="Cúcuta, Colombia",
                niche="Fitness & Salud",
                languages="Español",
                average_rating=0.0,
                verified_reviews_count=0,
                current_media_kit_version=1,
                has_infractions=False,
                is_available=True,
                is_verified=True,
                has_debts=False,
                followers_declared=4200
            )
            db.add(creator2_profile)
        elif not verify_password("CreatorPass123!", creator2.hashed_password):
            creator2.hashed_password = get_password_hash("CreatorPass123!")

        db.commit()
        logger.info("Credential accounts verified and ready; database free of fake campaigns and fake data.")

    except Exception as e:
        db.rollback()
        logger.error(f"Error seeding database: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
