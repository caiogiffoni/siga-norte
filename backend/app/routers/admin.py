from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth import get_current_admin, hash_password
from app.config import settings
from app.database import get_db
from app.models import Document, DocumentRecipient, User, UserRole
from app.schemas import (
    DocumentCreate,
    DocumentOut,
    PresignedUpload,
    UserCreate,
    UserOut,
    UserToggle,
)
from app.storage import delete_object, generate_upload_url

router = APIRouter()


@router.get("/users", response_model=list[UserOut])
async def list_users(
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_current_admin),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return result.scalars().all()


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_current_admin),
):
    user = User(
        email=payload.email,
        name=payload.name,
        hashed_password=hash_password(payload.password),
        role=UserRole.USER if payload.role == "USER" else UserRole.ADMIN,
        active=True,
    )
    db.add(user)
    try:
        await db.commit()
        await db.refresh(user)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists",
        )
    return user


@router.patch("/users/{user_id}/active", response_model=UserOut)
async def toggle_user_active(
    user_id: str,
    payload: UserToggle,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_current_admin),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.active = payload.active
    await db.commit()
    await db.refresh(user)
    return user


@router.get("/documents", response_model=list[DocumentOut])
async def list_all_documents(
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_current_admin),
):
    result = await db.execute(
        select(Document)
        .where(Document.deleted_at.is_(None))
        .options(
            selectinload(Document.recipients).selectinload(DocumentRecipient.user),
            selectinload(Document.uploaded_by),
        )
        .order_by(Document.uploaded_at.desc())
    )
    return result.scalars().all()


@router.post("/documents", response_model=PresignedUpload)
async def create_document(
    payload: DocumentCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    # Validate recipients exist and are active.
    result = await db.execute(
        select(User).where(User.id.in_(payload.recipient_ids), User.active.is_(True))
    )
    active_recipients = {str(user.id): user for user in result.scalars().all()}

    missing = [rid for rid in payload.recipient_ids if str(rid) not in active_recipients]
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid or inactive recipient IDs: {missing}",
        )

    storage_key = f"docs/{uuid4()}.pdf"
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.document_ttl_days)

    document = Document(
        label=payload.label,
        filename=payload.filename,
        storage_key=storage_key,
        content_type="application/pdf",
        size_bytes=payload.size_bytes,
        uploaded_by_id=admin.id,
        expires_at=expires_at,
    )
    db.add(document)
    await db.flush()

    for recipient_id in payload.recipient_ids:
        db.add(DocumentRecipient(document_id=document.id, user_id=recipient_id))

    await db.commit()
    await db.refresh(document)

    # Eager-load relationships for the response.
    result = await db.execute(
        select(Document)
        .where(Document.id == document.id)
        .options(
            selectinload(Document.recipients).selectinload(DocumentRecipient.user),
            selectinload(Document.uploaded_by),
        )
    )
    document = result.scalar_one()

    upload_url = generate_upload_url(storage_key)
    return {"document": document, "upload_url": upload_url}


@router.delete("/documents/{document_id}")
async def delete_document(
    document_id: str,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_current_admin),
):
    result = await db.execute(
        select(Document).where(Document.id == document_id, Document.deleted_at.is_(None))
    )
    document = result.scalar_one_or_none()
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    document.deleted_at = datetime.now(timezone.utc)
    await db.commit()

    # Remove the actual file in the background; failures are logged but do not block.
    try:
        await delete_object(document.storage_key)
    except Exception:
        # In production, replace this with proper logging / alerting.
        pass

    return {"ok": True}
