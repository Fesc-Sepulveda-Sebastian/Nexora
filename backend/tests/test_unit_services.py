import hashlib
import json
import time
from datetime import datetime, timedelta, timezone
import pytest
from jose import jwt

from app.cli import create_admin_user
from app.config import settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    get_password_hash,
    verify_password,
)
from app.models.campaign import Campaign, CampaignStatus, CompensationType
from app.models.user import OAuthConsent, Profile, User
from app.schemas.campaign import validate_campaign_for_publishing
from app.services.metrics_service import MetricsService, _fallback_snapshots_store
from app.services.recommender import RecommenderService
from app.services.storage_service import MAX_EVIDENCE_SIZE_BYTES, StorageService


pytestmark = pytest.mark.unit


# ---------------------------------------------------------------------------
# Security: Bcrypt & JWT
# ---------------------------------------------------------------------------

def test_password_hashing_and_72_byte_truncation():
    hashed = get_password_hash("NexoraPass2026!")
    assert hashed != "NexoraPass2026!"
    assert verify_password("NexoraPass2026!", hashed) is True
    assert verify_password("WrongPassword", hashed) is False
    assert verify_password("anything", "not-a-valid-bcrypt-hash") is False

    # Bcrypt truncates input at 72 bytes safely
    long_prefix = "A" * 72
    long_hashed = get_password_hash(long_prefix + "extra")
    assert verify_password(long_prefix + "other", long_hashed) is True


def test_jwt_claims_expiration_and_fallback_keys(monkeypatch):
    token = create_access_token(
        subject="user-123",
        role="creador",
        email="  Creator@Nexora.CO  ",
        display_name="Ana María",
        location_declared="Medellín",
        niche="Moda",
    )
    payload = decode_access_token(token)
    assert payload is not None
    assert payload["sub"] == "user-123"
    assert payload["role"] == "creador"
    assert payload["email"] == "creator@nexora.co"
    assert payload["display_name"] == "Ana María"
    assert payload["location_declared"] == "Medellín"
    assert payload["niche"] == "Moda"

    expired = create_access_token(
        subject="user-exp",
        role="marca",
        expires_delta=timedelta(seconds=-5),
    )
    assert decode_access_token(expired) is None
    assert decode_access_token("invalid.jwt.token") is None

    # Fallback key compatibility across restarted dev workers
    fallback_token = jwt.encode(
        {"sub": "legacy-user", "role": "creador", "exp": datetime.utcnow() + timedelta(minutes=10)},
        "nexora-super-secret-key-change-in-production-2026-fesc",
        algorithm=settings.ALGORITHM,
    )
    decoded_fallback = decode_access_token(fallback_token)
    assert decoded_fallback is not None
    assert decoded_fallback["sub"] == "legacy-user"


# ---------------------------------------------------------------------------
# StorageService: sanitization, traversal guard, HMAC signature, SHA-256
# ---------------------------------------------------------------------------

def test_storage_sanitization_mime_and_path_traversal(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "LOCAL_STORAGE_DIR", str(tmp_path))
    svc = StorageService()

    assert svc._sanitize_filename("../../evil script?.png") == "evil_script_.png"
    assert svc.validate_content_type("image/PNG; charset=utf-8") == "image/png"

    with pytest.raises(ValueError):
        svc.validate_content_type("application/x-msdownload")

    with pytest.raises(ValueError):
        svc._safe_local_path("other_dir/file.png")

    with pytest.raises(ValueError):
        svc._safe_local_path("deliverables/../../secrets.txt")


def test_storage_signed_upload_and_sha256_verification(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "LOCAL_STORAGE_DIR", str(tmp_path))
    svc = StorageService()

    # Force fallback to local signed storage regardless of environment
    monkeypatch.setattr(svc, "_is_minio_reachable", lambda: False)

    presigned = svc.generate_presigned_upload_url("reel captura.png", "image/png", expires_in=60)
    assert presigned["storage_backend"] == "local"
    file_key = presigned["file_key"]
    assert file_key.startswith("deliverables/")

    # Extract params from upload URL
    query = presigned["upload_url"].split("?", 1)[1]
    params = dict(pair.split("=", 1) for pair in query.split("&"))
    assert svc.verify_local_upload_signature(
        file_key=file_key,
        content_type="image/png",
        expires=int(params["expires"]),
        signature=params["sig"],
    )
    assert not svc.verify_local_upload_signature(
        file_key=file_key,
        content_type="image/png",
        expires=int(time.time()) - 10,
        signature=params["sig"],
    )
    assert not svc.verify_local_upload_signature(
        file_key=file_key,
        content_type="image/png",
        expires=int(params["expires"]),
        signature="0" * 64,
    )

    payload = b"\x89PNG\r\n\x1a\n" + b"evidence-content" * 10
    expected_sha = hashlib.sha256(payload).hexdigest()

    # Reject empty or oversized uploads
    with pytest.raises(ValueError):
        svc.save_local_object(file_key, "image/png", b"")
    with pytest.raises(ValueError):
        svc.save_local_object(file_key, "image/png", b"x" * (MAX_EVIDENCE_SIZE_BYTES + 1))

    meta = svc.save_local_object(file_key, "image/png", payload)
    assert meta["sha256"] == expected_sha
    assert svc.verify_hash(payload, expected_sha.upper())

    verified_sha, size_bytes, mime = svc.verify_uploaded_object(file_key, presigned["public_url"], expected_sha)
    assert verified_sha == expected_sha
    assert size_bytes == len(payload)
    assert mime == "image/png"

    with pytest.raises(ValueError, match="SHA-256"):
        svc.verify_uploaded_object(file_key, presigned["public_url"], "f" * 64)


def test_storage_extract_file_key_variants(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "LOCAL_STORAGE_DIR", str(tmp_path))
    svc = StorageService()
    assert svc.extract_file_key(None, "/api/v1/storage/objects/deliverables/abc.png") == "deliverables/abc.png"
    assert svc.extract_file_key(None, f"http://localhost:9005/{svc.bucket}/deliverables/xyz.mp4") == "deliverables/xyz.mp4"
    with pytest.raises(ValueError):
        svc.extract_file_key(None, "https://example.com/unknown/path.png")


# ---------------------------------------------------------------------------
# MetricsService: RN-03 immutable DEMO snapshots & fallback store
# ---------------------------------------------------------------------------

def test_metrics_service_demo_snapshot_and_fallback_store(monkeypatch):
    import importlib

    metrics_module = importlib.import_module("app.services.metrics_service")
    _fallback_snapshots_store.clear()
    monkeypatch.setattr(metrics_module, "get_mongo_db", lambda: None)

    snap_ig = MetricsService.create_demo_snapshot("creator-1", "instagram", 10000, 5.5, city="Cali")
    assert snap_ig.plataforma == "INSTAGRAM"
    assert snap_ig.estado == "DEMO"
    assert snap_ig.fuente_origen == "DEMO_SIMULADO_INSTAGRAM"
    assert snap_ig.esquema_version == "1.0.0"
    assert snap_ig.engagement.calculated_percentage == 5.5
    assert "SIMULADO" in snap_ig.authenticity_notice

    snap_tt = MetricsService.create_mock_connected_snapshot("creator-1", "tiktok", 20000, 7.2)
    assert snap_tt.estado == "DEMO"
    assert "API_OFICIAL" not in snap_tt.fuente_origen

    MetricsService.save_snapshot(snap_ig)
    MetricsService.save_snapshot(snap_tt)

    all_snaps = MetricsService.get_snapshots_for_account("creator-1")
    assert len(all_snaps) == 2

    only_ig = MetricsService.get_snapshots_for_account("creator-1", plataforma="instagram")
    assert len(only_ig) == 1
    assert only_ig[0]["plataforma"] == "INSTAGRAM"


# ---------------------------------------------------------------------------
# RecommenderService: Explainable unbiased scoring & filters
# ---------------------------------------------------------------------------

def _make_creator(
    cid: str,
    name: str,
    niche: str,
    location: str,
    followers: int = 10000,
    rating: float = 0.0,
    reviews: int = 0,
    formats: list | None = None,
    platforms: list | None = None,
    has_infractions: bool = False,
    is_available: bool = True,
) -> User:
    profile = Profile(
        user_id=cid,
        display_name=name,
        niche=niche,
        location_declared=location,
        followers_declared=followers,
        average_rating=rating,
        verified_reviews_count=reviews,
        has_infractions=has_infractions,
        is_available=is_available,
        portfolio_samples=json.dumps([{"format": f, "title": f"Sample {f}"} for f in (formats or [])]),
    )
    consents = [
        OAuthConsent(user_id=cid, platform=p, account_username=f"@{name.lower()}", is_active=True)
        for p in (platforms or [])
    ]
    return User(id=cid, email=f"{cid}@nexora.co", hashed_password="x", role="creador", profile=profile, oauth_consents=consents)


def test_recommender_filters_scoring_and_personalization_toggle():
    campaign = Campaign(
        id="camp-rec",
        brand_id="brand-1",
        title="Lanzamiento Moda",
        objective="Objetivo de campaña moda urbana",
        niche="Moda",
        deliverables=json.dumps([{"format": "Reel", "qty": 1, "specs": "30s"}]),
        selection_criteria=json.dumps({"min_followers": 5000, "location": "Bogotá", "platforms": ["Instagram", "TikTok"]}),
    )

    c_best = _make_creator(
        "c-best", "Valentina", "Moda Urbana", "Bogotá, Colombia",
        followers=12000, rating=5.0, reviews=4, formats=["Reel"], platforms=["Instagram", "TikTok"]
    )
    c_infraction = _make_creator("c-inf", "Infractor", "Moda", "Bogotá", has_infractions=True)
    c_unavailable = _make_creator("c-unavail", "Ocupado", "Moda", "Bogotá", is_available=False)
    c_small = _make_creator("c-small", "MuyNano", "Moda", "Bogotá", followers=1200)
    c_partial = _make_creator(
        "c-part", "Parcial", "Moda", "Cali", followers=8000, formats=["Reel"], platforms=["Instagram"]
    )

    result = RecommenderService.recommend_creators_for_campaign(
        campaign,
        [c_infraction, c_unavailable, c_small, c_partial, c_best],
        personalization_active=True,
    )
    ids = [item.creator_id for item in result.items]
    assert ids == ["c-best", "c-part"]
    # 35 niche + 25 location + 20 rating + 12 format + 8 platform = 100.0
    assert result.items[0].total_score == 100.0
    assert result.items[0].creator_tier == "Micro"
    assert result.items[1].total_score == 51.0  # 35 niche + 12 format + 4 (1/2 platforms)

    no_pers = RecommenderService.recommend_creators_for_campaign(
        campaign,
        [c_infraction, c_unavailable, c_best],
        personalization_active=False,
    )
    assert no_pers.personalization_active is False
    assert [item.creator_id for item in no_pers.items] == ["c-best"]
    assert no_pers.items[0].total_score == 50.0


# ---------------------------------------------------------------------------
# Campaign RN-01 edge cases & Admin CLI validation
# ---------------------------------------------------------------------------

def test_rn01_campaign_edge_cases():
    now = datetime.now(timezone.utc)
    bad_dates = Campaign(
        title="Campaña Fechas Mal",
        objective="Objetivo suficientemente largo",
        niche="Tecnología",
        deliverables='[{"format": "Post", "qty": 1, "specs": "Foto"}]',
        start_date=now + timedelta(days=5),
        end_date=now,
        compensation_type=CompensationType.CANJE,
        compensation_notes="ok",  # < 5 chars
        budget=0.0,
        selection_criteria='{"min_followers": 1000}',
    )
    errors = validate_campaign_for_publishing(bad_dates)
    assert any("posterior" in e for e in errors)
    assert any("canje" in e.lower() for e in errors)

    valid_barter = Campaign(
        title="Canje Restaurante",
        objective="Difundir menú degustación para dos personas",
        niche="Gastronomía",
        deliverables='[{"format": "Story", "qty": 3, "specs": "Mención directa"}]',
        start_date=now,
        end_date=now + timedelta(days=10),
        compensation_type=CompensationType.CANJE,
        compensation_notes="Cena VIP para dos personas",
        budget=0.0,
        selection_criteria='{"min_followers": 1000}',
    )
    assert validate_campaign_for_publishing(valid_barter) == []


def test_cli_create_admin_validation(db_session):
    with pytest.raises(ValueError, match="8 caracteres"):
        create_admin_user(db_session, "short@nexora.co", "123")

    admin = create_admin_user(db_session, "admin_unit@nexora.co", "StrongAdmin123!", "Admin Unit")
    assert admin.role == "administrador"

    with pytest.raises(ValueError, match="Ya existe"):
        create_admin_user(db_session, "admin_unit@nexora.co", "StrongAdmin123!")
