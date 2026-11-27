from datetime import datetime, timedelta, timezone
import pytest

from app.cli import create_admin_user
from app.models.audit import AuditLog
from app.models.user import User


pytestmark = pytest.mark.integration


def _register_and_login(
    client,
    email: str,
    role: str,
    display_name: str,
    password: str = "SecretPass123!",
):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": password,
            "role": role,
            "display_name": display_name,
            "location_declared": "Bogotá, Colombia",
            "niche": "Tecnología",
            "terms_accepted": True,
        },
    )
    assert reg.status_code == 201, reg.text
    data = reg.json()["data"]
    return data["access_token"], data["id"]


def _setup_active_collaboration(client, prefix: str):
    brand_token, brand_id = _register_and_login(client, f"{prefix}_b@nexora.co", "marca", f"{prefix} Brand")
    creator_token, creator_id = _register_and_login(client, f"{prefix}_c@nexora.co", "creador", f"{prefix} Creator")
    now = datetime.now(timezone.utc)

    camp = client.post(
        "/api/v1/campaigns",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={
            "title": f"Campaña {prefix}",
            "objective": "Validación de endpoints integrados de Nexora",
            "niche": "Tecnología",
            "start_date": now.isoformat(),
            "end_date": (now + timedelta(days=15)).isoformat(),
            "compensation_type": "pago_fijo",
            "budget": 600000.0,
            "deliverables": [{"format": "Reel", "qty": 1, "specs": "Reel técnico"}],
            "selection_criteria": {"min_followers": 500, "location": "Bogotá", "platforms": ["Instagram"]},
        },
    ).json()["data"]
    client.post(f"/api/v1/campaigns/{camp['id']}/publish", headers={"Authorization": f"Bearer {brand_token}"})

    app_id = client.post(
        f"/api/v1/campaigns/{camp['id']}/apply",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"creative_proposal": "Propuesta detallada de contenido tecnológico"},
    ).json()["data"]["id"]

    client.patch(
        f"/api/v1/applications/{app_id}/status",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"status": "Aceptada"},
    )
    collab_id = client.get(
        f"/api/v1/collaborations?campaign_id={camp['id']}",
        headers={"Authorization": f"Bearer {brand_token}"},
    ).json()["data"][0]["id"]

    client.post(
        f"/api/v1/collaborations/{collab_id}/accept",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"accepted_version_id": 1},
    )
    client.post(
        f"/api/v1/collaborations/{collab_id}/accept",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"accepted_version_id": 1},
    )
    return {
        "brand_token": brand_token,
        "brand_id": brand_id,
        "creator_token": creator_token,
        "creator_id": creator_id,
        "campaign_id": camp["id"],
        "application_id": app_id,
        "collaboration_id": collab_id,
    }


def test_health_and_stripe_webhook_contract(client):
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"
    assert "X-Correlation-ID" in health.headers

    hook = client.post(
        "/api/v1/webhooks/stripe",
        headers={"Stripe-Signature": "t=123,v1=demo"},
        content=b'{"type":"account.updated"}',
    )
    assert hook.status_code == 200
    assert hook.json()["received"] is True
    assert hook.json()["contract_status"] == "READY_FOR_PHASE_2_STRIPE_CONNECT"


def test_dispute_lifecycle_permissions_and_audit(client, db_session):
    ctx = _setup_active_collaboration(client, "disp")
    _, intruder_id = _register_and_login(client, "disp_intruder@nexora.co", "creador", "Intruder")
    intruder_token = client.post(
        "/api/v1/auth/login", json={"email": "disp_intruder@nexora.co", "password": "SecretPass123!"}
    ).json()["data"]["access_token"]

    create_admin_user(db_session, "disp_admin@nexora.co", "AdminPass123!", "Disp Admin")
    admin_token = client.post(
        "/api/v1/auth/login", json={"email": "disp_admin@nexora.co", "password": "AdminPass123!"}
    ).json()["data"]["access_token"]

    # Non-participant cannot open dispute
    forbidden = client.post(
        f"/api/v1/disputes/collaborations/{ctx['collaboration_id']}",
        headers={"Authorization": f"Bearer {intruder_token}"},
        json={"reason": "Intento de disputa de un tercero ajeno al acuerdo."},
    )
    assert forbidden.status_code == 403

    # Brand opens dispute
    opened = client.post(
        f"/api/v1/disputes/collaborations/{ctx['collaboration_id']}",
        headers={"Authorization": f"Bearer {ctx['brand_token']}"},
        json={
            "reason": "El entregable publicado no coincide con las especificaciones.",
            "evidence_urls": ["https://example.com/captura.png"],
        },
    )
    assert opened.status_code == 201, opened.text
    dispute_id = opened.json()["data"]["id"]
    assert opened.json()["data"]["status"] == "Abierta"

    # Collaboration must now be in Disputa state
    collab = client.get(
        f"/api/v1/collaborations/{ctx['collaboration_id']}",
        headers={"Authorization": f"Bearer {ctx['creator_token']}"},
    ).json()["data"]
    assert collab["status"] == "Disputa"

    # Regular users cannot list or resolve disputes
    assert client.get("/api/v1/disputes", headers={"Authorization": f"Bearer {ctx['brand_token']}"}).status_code == 403
    assert (
        client.post(
            f"/api/v1/disputes/{dispute_id}/resolve",
            headers={"Authorization": f"Bearer {ctx['creator_token']}"},
            json={
                "resolution_status": "Cerrada_Resuelta",
                "resolution_notes": "Auto-resolución no autorizada",
                "new_collaboration_status": "Cerrada",
            },
        ).status_code
        == 403
    )

    # Admin lists and resolves dispute
    disputes_list = client.get("/api/v1/disputes", headers={"Authorization": f"Bearer {admin_token}"})
    assert disputes_list.status_code == 200
    assert any(d["id"] == dispute_id for d in disputes_list.json()["data"])

    resolved = client.post(
        f"/api/v1/disputes/{dispute_id}/resolve",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "resolution_status": "Cerrada_Resuelta",
            "resolution_notes": "Se acuerda entrega correctiva aprobada por ambas partes.",
            "new_collaboration_status": "Cerrada",
        },
    )
    assert resolved.status_code == 200, resolved.text
    assert resolved.json()["data"]["status"] == "Cerrada_Resuelta"
    assert resolved.json()["data"]["new_state"] == "Cerrada"

    # Verify audit trail persisted
    audit_row = (
        db_session.query(AuditLog)
        .filter(AuditLog.entidad == "dispute", AuditLog.entidad_id == dispute_id, AuditLog.operacion == "RESOLVE_DISPUTE")
        .first()
    )
    assert audit_row is not None
    assert audit_row.resultado == "SUCCESS"


def test_messages_notifications_and_role_guards(client):
    ctx = _setup_active_collaboration(client, "msg")
    outsider_token, outsider_id = _register_and_login(client, "msg_outsider@nexora.co", "creador", "Outsider")

    # Outsider cannot send message into collaboration
    assert (
        client.post(
            "/api/v1/messages",
            headers={"Authorization": f"Bearer {outsider_token}"},
            json={
                "collaboration_id": ctx["collaboration_id"],
                "recipient_id": ctx["brand_id"],
                "content": "Mensaje no autorizado",
            },
        ).status_code
        == 403
    )

    # Participant cannot address non-participant recipient
    assert (
        client.post(
            "/api/v1/messages",
            headers={"Authorization": f"Bearer {ctx['brand_token']}"},
            json={
                "collaboration_id": ctx["collaboration_id"],
                "recipient_id": outsider_id,
                "content": "Destinatario inválido",
            },
        ).status_code
        == 400
    )

    # Valid message creates persistent message and notification
    sent = client.post(
        "/api/v1/messages",
        headers={"Authorization": f"Bearer {ctx['brand_token']}"},
        json={
            "collaboration_id": ctx["collaboration_id"],
            "recipient_id": ctx["creator_id"],
            "content": "Hola, aprobamos el guion inicial.",
        },
    )
    assert sent.status_code == 201, sent.text

    history = client.get(
        f"/api/v1/messages/{ctx['collaboration_id']}",
        headers={"Authorization": f"Bearer {ctx['creator_token']}"},
    )
    assert history.status_code == 200
    assert len(history.json()["data"]) == 1
    assert history.json()["data"][0]["content"] == "Hola, aprobamos el guion inicial."

    notifs = client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {ctx['creator_token']}"})
    assert notifs.status_code == 200
    assert len(notifs.json()["data"]) >= 1
    assert notifs.json()["data"][0]["event_type"] == "new_message"


def test_campaign_application_rating_and_storage_guards(client):
    brand_token, _ = _register_and_login(client, "guard_b@nexora.co", "marca", "Guard Brand")
    creator_token, creator_id = _register_and_login(client, "guard_c@nexora.co", "creador", "Guard Creator")

    # Creator cannot create campaigns
    assert (
        client.post(
            "/api/v1/campaigns",
            headers={"Authorization": f"Bearer {creator_token}"},
            json={"title": "Campaña Ilegal", "objective": "No debería permitirse", "niche": "Moda"},
        ).status_code
        == 403
    )

    now = datetime.now(timezone.utc)
    draft = client.post(
        "/api/v1/campaigns",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={
            "title": "Campaña Guards",
            "objective": "Probar validaciones de postulación y storage",
            "niche": "Moda",
            "start_date": now.isoformat(),
            "end_date": (now + timedelta(days=10)).isoformat(),
            "compensation_type": "pago_fijo",
            "budget": 300000.0,
            "deliverables": [{"format": "Post", "qty": 1, "specs": "Post galería"}],
            "selection_criteria": {"min_followers": 500, "location": "Bogotá", "platforms": ["Instagram"]},
        },
    ).json()["data"]

    # Cannot apply while still Borrador
    draft_apply = client.post(
        f"/api/v1/campaigns/{draft['id']}/apply",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"creative_proposal": "Propuesta cuando aún está en borrador"},
    )
    assert draft_apply.status_code == 400

    # Publish & apply
    client.post(f"/api/v1/campaigns/{draft['id']}/publish", headers={"Authorization": f"Bearer {brand_token}"})
    first_apply = client.post(
        f"/api/v1/campaigns/{draft['id']}/apply",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"creative_proposal": "Primera propuesta válida para campaña"},
    )
    assert first_apply.status_code == 201
    app_id = first_apply.json()["data"]["id"]

    # Duplicate application by same creator rejected
    dup_apply = client.post(
        f"/api/v1/campaigns/{draft['id']}/apply",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"creative_proposal": "Segunda propuesta duplicada del mismo creador"},
    )
    assert dup_apply.status_code == 400

    # Invalid MIME on presigned URL rejected (422) & invalid HMAC on upload rejected (403)
    bad_mime = client.post(
        "/api/v1/storage/presigned-url",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"filename": "malware.exe", "content_type": "application/x-msdownload"},
    )
    assert bad_mime.status_code == 422

    bad_sig_put = client.put(
        "/api/v1/storage/upload?file_key=deliverables/test.png&content_type=image/png&expires=9999999999&sig=bad",
        content=b"bytes",
    )
    assert bad_sig_put.status_code == 403

    # Accept -> Accept both -> Close -> Duplicate rating blocked & rating average verified
    client.patch(
        f"/api/v1/applications/{app_id}/status",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"status": "Aceptada"},
    )
    collab_id = client.get(
        f"/api/v1/collaborations?campaign_id={draft['id']}",
        headers={"Authorization": f"Bearer {brand_token}"},
    ).json()["data"][0]["id"]
    client.post(
        f"/api/v1/collaborations/{collab_id}/accept",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"accepted_version_id": 1},
    )
    client.post(
        f"/api/v1/collaborations/{collab_id}/accept",
        headers={"Authorization": f"Bearer {creator_token}"},
        json={"accepted_version_id": 1},
    )
    client.post(
        f"/api/v1/collaborations/{collab_id}/close",
        headers={"Authorization": f"Bearer {brand_token}"},
    )

    r1 = client.post(
        "/api/v1/ratings",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"collaboration_id": collab_id, "score": 4, "comment": "Buen desempeño"},
    )
    assert r1.status_code == 201

    r_dup = client.post(
        "/api/v1/ratings",
        headers={"Authorization": f"Bearer {brand_token}"},
        json={"collaboration_id": collab_id, "score": 5, "comment": "Intento duplicado"},
    )
    assert r_dup.status_code == 400

    mk = client.get(f"/api/v1/users/{creator_id}/media-kit").json()["data"]
    assert mk["verified_reviews_count"] == 1
    assert mk["average_rating"] == 4.0
