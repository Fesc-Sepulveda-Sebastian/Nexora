import os
import pytest
from app.database import Base, engine
from app.seed_data import seed


def test_register_returns_token_and_case_insensitive_login(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "  NuevoUsuario@Nexora.CO  ",
            "password": "Password123!",
            "role": "creador",
            "display_name": "Nuevo Creador",
            "location_declared": "Cúcuta, Colombia",
            "niche": "Tecnología",
            "terms_accepted": True,
        },
    )
    assert reg.status_code == 201, reg.text
    reg_data = reg.json()["data"]
    assert reg_data["email"] == "nuevousuario@nexora.co"
    assert reg_data["access_token"]

    # Immediate access to protected endpoints works with registration token
    me = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {reg_data['access_token']}"})
    assert me.status_code == 200
    assert me.json()["data"]["email"] == "nuevousuario@nexora.co"

    # Case-insensitive + whitespace login works
    login_ok = client.post(
        "/api/v1/auth/login",
        json={"email": "NUEVOUSUARIO@nexora.co ", "password": "Password123!"},
    )
    assert login_ok.status_code == 200
    assert login_ok.json()["data"]["access_token"]

    # Wrong password strictly returns 401 with clear warning message
    login_bad = client.post(
        "/api/v1/auth/login",
        json={"email": "nuevousuario@nexora.co", "password": "WrongPassword999"},
    )
    assert login_bad.status_code == 401
    assert "no concuerdan" in login_bad.json()["detail"].lower()


def test_deterministic_seed_and_vercel_serverless_rehydration(client, monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    seed()

    # Log in as seeded demo accounts (Marca, Sofia, Carlos, Admin)
    demo_accounts = [
        ("marca@cucutagourmet.com", "BrandPass123!", "marca"),
        ("sofia@cucutafoodie.com", "CreatorPass123!", "creador"),
        ("carlos@cucutafit.com", "CreatorPass123!", "creador"),
        ("admin@nexora.co", "AdminPass123!", "administrador"),
    ]
    tokens = {}
    for email, pwd, expected_role in demo_accounts:
        res = client.post("/api/v1/auth/login", json={"email": email, "password": pwd})
        assert res.status_code == 200, f"Login failed for {email}: {res.text}"
        tokens[email] = res.json()["data"]["access_token"]
        assert res.json()["data"]["role"] == expected_role

    # Register a new user in container A
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "serverless_user@nexora.co",
            "password": "ServerlessPass123!",
            "role": "marca",
            "display_name": "Marca Serverless",
            "terms_accepted": True,
        },
    )
    assert reg.status_code == 201
    reg_token = reg.json()["data"]["access_token"]

    # Simulate Vercel cold-start on another container where /tmp DB was wiped and re-seeded
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed()

    # All 4 demo tokens + newly registered user's token MUST remain valid (no 401!)
    for email, tok in tokens.items():
        r = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {tok}"})
        assert r.status_code == 200, f"Token for {email} lost session after container reset: {r.text}"
        assert r.json()["data"]["email"] == email

    r_reg = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {reg_token}"})
    assert r_reg.status_code == 200, r_reg.text
    assert r_reg.json()["data"]["email"] == "serverless_user@nexora.co"

    # Re-login on reset container with newly registered user via signed cookie also works
    # and rejects bad passwords with 401
    relogin_bad = client.post(
        "/api/v1/auth/login",
        json={"email": "serverless_user@nexora.co", "password": "BadPassword123!"},
    )
    assert relogin_bad.status_code == 401

    relogin_ok = client.post(
        "/api/v1/auth/login",
        json={"email": "serverless_user@nexora.co", "password": "ServerlessPass123!"},
    )
    assert relogin_ok.status_code == 200, relogin_ok.text
