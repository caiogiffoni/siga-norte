import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_admin_can_create_user(client: AsyncClient, admin_token: str):
    response = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "user@test.com", "name": "Test User", "password": "secret"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "user@test.com"
    assert data["role"] == "USER"
    assert data["active"] is True


@pytest.mark.asyncio
async def test_non_admin_cannot_create_user(client: AsyncClient, admin_token: str):
    create_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "normal@test.com", "name": "Normal", "password": "secret"},
    )
    assert create_resp.status_code == 201

    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "normal@test.com", "password": "secret"},
    )
    normal_token = login_resp.json()["access_token"]

    response = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {normal_token}"},
        json={"email": "other@test.com", "name": "Other", "password": "secret"},
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_admin_can_toggle_user_active(client: AsyncClient, admin_token: str):
    create_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "toggle@test.com", "name": "Toggle", "password": "secret"},
    )
    user_id = create_resp.json()["id"]

    response = await client.patch(
        f"/api/admin/users/{user_id}/active",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"active": False},
    )
    assert response.status_code == 200
    assert response.json()["active"] is False


@pytest.mark.asyncio
async def test_deactivated_user_cannot_login(client: AsyncClient, admin_token: str):
    create_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "inactive@test.com", "name": "Inactive", "password": "secret"},
    )
    user_id = create_resp.json()["id"]

    await client.patch(
        f"/api/admin/users/{user_id}/active",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"active": False},
    )

    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "inactive@test.com", "password": "secret"},
    )
    assert login_resp.status_code == 401


@pytest.mark.asyncio
async def test_admin_can_upload_and_delete_document(client: AsyncClient, admin_token: str):
    user_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "recipient@test.com", "name": "Recipient", "password": "secret"},
    )
    user_id = user_resp.json()["id"]

    upload_resp = await client.post(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {admin_token}"},
        files={
            "label": (None, "Passagem Aérea"),
            "recipient_ids": (None, user_id),
            "file": ("ticket.pdf", b"%PDF-1.4 test content", "application/pdf"),
        },
    )
    assert upload_resp.status_code == 201
    doc = upload_resp.json()
    assert doc["label"] == "Passagem Aérea"
    assert doc["filename"] == "ticket.pdf"
    assert any(u["id"] == user_id for u in doc["users"])

    docs_resp = await client.get(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert docs_resp.status_code == 200
    assert any(d["id"] == doc["id"] for d in docs_resp.json())

    delete_resp = await client.delete(
        f"/api/admin/documents/{doc['id']}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert delete_resp.status_code == 200
    assert delete_resp.json()["ok"] is True


@pytest.mark.asyncio
async def test_non_admin_cannot_upload_document(client: AsyncClient, admin_token: str):
    user_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "uploader@test.com", "name": "Uploader", "password": "secret"},
    )
    user_id = user_resp.json()["id"]

    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "uploader@test.com", "password": "secret"},
    )
    user_token = login_resp.json()["access_token"]

    response = await client.post(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {user_token}"},
        files={
            "label": (None, "Passagem Aérea"),
            "recipient_ids": (None, user_id),
            "file": ("ticket.pdf", b"%PDF-1.4", "application/pdf"),
        },
    )
    assert response.status_code == 403
