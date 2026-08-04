import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_user_sees_only_assigned_documents(client: AsyncClient, admin_token: str):
    # Create two users and a document for only one of them.
    alice_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "alice@test.com", "name": "Alice", "password": "secret"},
    )
    alice_id = alice_resp.json()["id"]

    bob_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "bob@test.com", "name": "Bob", "password": "secret"},
    )
    bob_id = bob_resp.json()["id"]

    await client.post(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {admin_token}"},
        files={
            "label": (None, "Hotel"),
            "recipient_ids": (None, alice_id),
            "file": ("hotel.pdf", b"%PDF-1.4", "application/pdf"),
        },
    )

    bob_login = await client.post(
        "/api/auth/login",
        json={"email": "bob@test.com", "password": "secret"},
    )
    bob_token = bob_login.json()["access_token"]

    docs_resp = await client.get(
        "/api/documents",
        headers={"Authorization": f"Bearer {bob_token}"},
    )
    assert docs_resp.status_code == 200
    assert docs_resp.json() == []

    alice_login = await client.post(
        "/api/auth/login",
        json={"email": "alice@test.com", "password": "secret"},
    )
    alice_token = alice_login.json()["access_token"]

    docs_resp = await client.get(
        "/api/documents",
        headers={"Authorization": f"Bearer {alice_token}"},
    )
    assert docs_resp.status_code == 200
    docs = docs_resp.json()
    assert len(docs) == 1
    assert docs[0]["label"] == "Hotel"


@pytest.mark.asyncio
async def test_user_can_download_assigned_document(client: AsyncClient, admin_token: str):
    user_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "downloader@test.com", "name": "Downloader", "password": "secret"},
    )
    user_id = user_resp.json()["id"]

    upload_resp = await client.post(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {admin_token}"},
        files={
            "label": (None, "Carro"),
            "recipient_ids": (None, user_id),
            "file": ("car.pdf", b"%PDF-1.4 car", "application/pdf"),
        },
    )
    doc_id = upload_resp.json()["id"]

    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "downloader@test.com", "password": "secret"},
    )
    user_token = login_resp.json()["access_token"]

    download_resp = await client.get(
        f"/api/documents/{doc_id}/download",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert download_resp.status_code == 200
    assert download_resp.headers["content-type"] == "application/pdf"
    assert download_resp.content == b"%PDF-1.4 car"


@pytest.mark.asyncio
async def test_user_cannot_download_others_document(client: AsyncClient, admin_token: str):
    # Create victim's document
    victim_resp = await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "victim@test.com", "name": "Victim", "password": "secret"},
    )
    victim_id = victim_resp.json()["id"]

    upload_resp = await client.post(
        "/api/admin/documents",
        headers={"Authorization": f"Bearer {admin_token}"},
        files={
            "label": (None, "Passagem Aérea"),
            "recipient_ids": (None, victim_id),
            "file": ("ticket.pdf", b"%PDF-1.4", "application/pdf"),
        },
    )
    doc_id = upload_resp.json()["id"]

    # Create attacker
    await client.post(
        "/api/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"email": "attacker@test.com", "name": "Attacker", "password": "secret"},
    )
    attacker_login = await client.post(
        "/api/auth/login",
        json={"email": "attacker@test.com", "password": "secret"},
    )
    attacker_token = attacker_login.json()["access_token"]

    response = await client.get(
        f"/api/documents/{doc_id}/download",
        headers={"Authorization": f"Bearer {attacker_token}"},
    )
    assert response.status_code == 403
