import os
import secrets
from typing import Generator, Optional
from fastapi import Depends, HTTPException, status, Header, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import SessionLocal, get_db, engine
from app.core.security import decode_access_token, get_password_hash
from app.models.user import User, Profile, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


def _resolve_user_from_payload(db: Session, payload: dict) -> Optional[User]:
    user_id: Optional[str] = payload.get("sub")
    if not user_id:
        return None

    user = db.query(User).filter(User.id == user_id).first()
    if user is not None:
        return user

    # Ensure ephemeral Serverless SQLite DB has seeded accounts if cold-started
    email = payload.get("email")
    if email:
        if os.getenv("VERCEL") and "sqlite" in str(engine.url):
            try:
                from app.seed_data import seed
                seed()
            except Exception:
                pass
        clean_email = email.strip().lower()
        user = db.query(User).filter(func.lower(User.email) == clean_email).first()
        if user is not None:
            return user

        # Ephemeral Serverless container rehydration for verified signed JWTs of newly registered users
        if os.getenv("VERCEL") and "sqlite" in str(engine.url):
            role = payload.get("role") or UserRole.CREADOR.value
            display_name = payload.get("display_name") or clean_email.split("@")[0]
            try:
                rehydrated_user = User(
                    id=user_id,
                    email=clean_email,
                    hashed_password=get_password_hash(secrets.token_urlsafe(32)),
                    role=role,
                    is_active=True,
                    privacy_status="active",
                )
                db.add(rehydrated_user)
                db.flush()

                rehydrated_profile = Profile(
                    user_id=rehydrated_user.id,
                    display_name=display_name,
                    location_declared=payload.get("location_declared") or "Cúcuta, Colombia",
                    niche=payload.get("niche") or "General",
                    average_rating=0.0,
                    verified_reviews_count=0,
                )
                db.add(rehydrated_profile)
                db.commit()
                db.refresh(rehydrated_user)
                return rehydrated_user
            except Exception:
                db.rollback()
                return db.query(User).filter(func.lower(User.email) == clean_email).first()

    return None


def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales de autenticación inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    user = _resolve_user_from_payload(db, payload)
    if user is None or not user.is_active or user.privacy_status == "deleted":
        raise credentials_exception

    return user


def get_optional_current_user(
    db: Session = Depends(get_db),
    token: Optional[str] = Depends(oauth2_scheme_optional)
) -> Optional[User]:
    if not token:
        return None
    payload = decode_access_token(token)
    if payload is None:
        return None
    user = _resolve_user_from_payload(db, payload)
    if user is None or not user.is_active or user.privacy_status == "deleted":
        return None
    return user

def require_role(required_role: UserRole):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role != required_role.value and current_user.role != UserRole.ADMINISTRADOR.value:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permisos insuficientes. Requiere rol de {required_role.value}."
            )
        return current_user
    return role_checker

def get_correlation_id(
    request: Request,
    x_correlation_id: Optional[str] = Header(None)
) -> str:
    if hasattr(request.state, "correlation_id") and request.state.correlation_id:
        return request.state.correlation_id
    return x_correlation_id or "corr-default"
